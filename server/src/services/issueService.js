import { prisma } from '../config/prisma.js'
import { ApiError } from '../utils/ApiError.js'
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js'
import * as s3Service from './s3Service.js'

const reporterSelect = { id: true, name: true, email: true }
const categorySelect = { id: true, name: true }
const changedBySelect = { id: true, name: true, role: true }

// The bucket is private, so nothing is ever persisted as a permanent URL —
// only the S3 object key is stored (imageKey). Every issue returned to a
// client goes through this to swap imageKey for a short-lived signed GET
// URL, keeping "imageUrl" as the response field name so nothing on the
// frontend needs to know S3 keys exist.
export async function toPublicIssue(issue) {
  const { imageKey, ...rest } = issue
  return {
    ...rest,
    imageUrl: imageKey ? await s3Service.getSignedImageUrl(imageKey) : null,
  }
}

function buildWhere(filters) {
  const where = {}
  if (filters.status) where.status = filters.status
  if (filters.priority) where.priority = filters.priority
  if (filters.category) where.categoryId = filters.category
  if (filters.userId) where.userId = filters.userId
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
      { location: { contains: filters.search, mode: 'insensitive' } },
    ]
  }
  return where
}

function buildOrderBy(sort) {
  if (sort === 'oldest') return [{ createdAt: 'asc' }]
  if (sort === 'priority') return [{ priority: 'desc' }, { createdAt: 'desc' }]
  return [{ createdAt: 'desc' }]
}

export async function listIssues(filters) {
  const { page, limit, skip } = parsePagination(filters)
  const where = buildWhere(filters)
  const orderBy = buildOrderBy(filters.sort)

  const [issuesRaw, total] = await Promise.all([
    prisma.issue.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: { reporter: { select: reporterSelect }, category: { select: categorySelect } },
    }),
    prisma.issue.count({ where }),
  ])

  const issues = await Promise.all(issuesRaw.map(toPublicIssue))
  return { issues, pagination: buildPaginationMeta({ page, limit, total }) }
}

export async function getIssueById(id) {
  const issue = await prisma.issue.findUnique({
    where: { id },
    include: {
      reporter: { select: reporterSelect },
      category: { select: categorySelect },
      updates: {
        orderBy: { createdAt: 'asc' },
        include: { changedBy: { select: changedBySelect } },
      },
    },
  })
  if (!issue) throw ApiError.notFound('Issue not found.')
  return toPublicIssue(issue)
}

export async function createIssue(data, reporterId, file) {
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } })
  if (!category) throw ApiError.badRequest('Category does not exist.')

  let imageKey = null
  if (file) {
    imageKey = await s3Service.uploadIssueImage({
      userId: reporterId,
      buffer: file.buffer,
      mimeType: file.mimetype,
      originalName: file.originalname,
    })
  }

  try {
    const issue = await prisma.$transaction(async (tx) => {
      const created = await tx.issue.create({
        data: {
          title: data.title,
          description: data.description,
          location: data.location,
          categoryId: data.categoryId,
          priority: data.priority,
          imageKey,
          userId: reporterId,
          status: 'OPEN',
        },
        include: { reporter: { select: reporterSelect }, category: { select: categorySelect } },
      })

      await tx.issueUpdate.create({
        data: {
          issueId: created.id,
          changedById: reporterId,
          oldStatus: null,
          newStatus: 'OPEN',
          note: 'Issue submitted.',
        },
      })

      return created
    })

    return toPublicIssue(issue)
  } catch (err) {
    // The S3 upload succeeded but the DB write didn't — clean up the
    // now-orphaned object rather than leaving it in the bucket forever.
    if (imageKey) await s3Service.deleteIssueImage(imageKey)
    throw err
  }
}

export async function updateIssue(id, data, file, removeImage) {
  const existing = await prisma.issue.findUnique({ where: { id } })
  if (!existing) throw ApiError.notFound('Issue not found.')

  if (data.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } })
    if (!category) throw ApiError.badRequest('Category does not exist.')
  }

  let nextImageKey = existing.imageKey
  let uploadedKey = null

  if (file) {
    nextImageKey = await s3Service.uploadIssueImage({
      userId: existing.userId,
      buffer: file.buffer,
      mimeType: file.mimetype,
      originalName: file.originalname,
    })
    uploadedKey = nextImageKey
  } else if (removeImage) {
    nextImageKey = null
  }

  try {
    const updated = await prisma.issue.update({
      where: { id },
      data: { ...data, imageKey: nextImageKey },
      include: { reporter: { select: reporterSelect }, category: { select: categorySelect } },
    })

    // Only remove the old object once the DB write it depends on has
    // actually succeeded, and only when it's being replaced or cleared.
    if (existing.imageKey && existing.imageKey !== nextImageKey) {
      await s3Service.deleteIssueImage(existing.imageKey)
    }

    return toPublicIssue(updated)
  } catch (err) {
    if (uploadedKey) await s3Service.deleteIssueImage(uploadedKey)
    throw err
  }
}

export async function deleteIssue(id) {
  const existing = await prisma.issue.findUnique({ where: { id } })
  if (!existing) throw ApiError.notFound('Issue not found.')
  await prisma.issue.delete({ where: { id } })
  if (existing.imageKey) await s3Service.deleteIssueImage(existing.imageKey)
}

export async function updateIssueStatus(id, newStatus, actorId, note) {
  const existing = await prisma.issue.findUnique({ where: { id } })
  if (!existing) throw ApiError.notFound('Issue not found.')

  const issue = await prisma.$transaction(async (tx) => {
    const updated = await tx.issue.update({
      where: { id },
      data: { status: newStatus },
      include: { reporter: { select: reporterSelect }, category: { select: categorySelect } },
    })

    await tx.issueUpdate.create({
      data: {
        issueId: id,
        changedById: actorId,
        oldStatus: existing.status,
        newStatus,
        note: note?.trim() || `Status changed to ${newStatus.replace('_', ' ')}.`,
      },
    })

    return updated
  })

  return toPublicIssue(issue)
}

export async function updateIssuePriority(id, newPriority, actorId) {
  const existing = await prisma.issue.findUnique({ where: { id } })
  if (!existing) throw ApiError.notFound('Issue not found.')

  const issue = await prisma.$transaction(async (tx) => {
    const updated = await tx.issue.update({
      where: { id },
      data: { priority: newPriority },
      include: { reporter: { select: reporterSelect }, category: { select: categorySelect } },
    })

    await tx.issueUpdate.create({
      data: {
        issueId: id,
        changedById: actorId,
        oldStatus: existing.status,
        newStatus: existing.status,
        note: `Priority changed from ${existing.priority} to ${newPriority}.`,
      },
    })

    return updated
  })

  return toPublicIssue(issue)
}

export async function addIssueUpdateNote(id, actorId, note) {
  const existing = await prisma.issue.findUnique({ where: { id } })
  if (!existing) throw ApiError.notFound('Issue not found.')

  return prisma.issueUpdate.create({
    data: {
      issueId: existing.id,
      changedById: actorId,
      oldStatus: existing.status,
      newStatus: existing.status,
      note,
    },
    include: { changedBy: { select: changedBySelect } },
  })
}
