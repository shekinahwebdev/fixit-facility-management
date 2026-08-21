import { prisma } from '../config/prisma.js'
import { toPublicIssue } from './issueService.js'

export async function getAdminStats() {
  const [total, open, inProgress, resolved, urgent, categoryCounts, recentIssuesRaw, recentlyResolvedRaw, recentActivityRaw] =
    await Promise.all([
      prisma.issue.count(),
      prisma.issue.count({ where: { status: 'OPEN' } }),
      prisma.issue.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.issue.count({ where: { status: 'RESOLVED' } }),
      prisma.issue.count({ where: { priority: 'URGENT', status: { not: 'RESOLVED' } } }),
      prisma.issue.groupBy({ by: ['categoryId'], _count: { _all: true } }),
      prisma.issue.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { category: { select: { name: true } } },
      }),
      prisma.issue.findMany({
        where: { status: 'RESOLVED' },
        orderBy: { updatedAt: 'desc' },
        take: 5,
      }),
      prisma.issueUpdate.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: { issue: { select: { title: true } }, changedBy: { select: { name: true } } },
      }),
    ])

  const categories = await prisma.category.findMany({
    where: { id: { in: categoryCounts.map((c) => c.categoryId) } },
    select: { id: true, name: true },
  })
  const categoryNameById = Object.fromEntries(categories.map((c) => [c.id, c.name]))

  const categoryBreakdown = categoryCounts
    .map((c) => ({ id: c.categoryId, name: categoryNameById[c.categoryId], count: c._count._all }))
    .sort((a, b) => b.count - a.count)

  // toPublicIssue swaps the stored imageKey for a signed URL (or null) —
  // no raw S3 object key should ever leave the API, even in this summary.
  const recentIssues = await Promise.all(
    recentIssuesRaw.map(async (issue) => ({ ...(await toPublicIssue(issue)), categoryName: issue.category.name }))
  )
  const recentlyResolved = await Promise.all(recentlyResolvedRaw.map(toPublicIssue))
  const recentActivity = recentActivityRaw.map((update) => ({
    ...update,
    issueTitle: update.issue.title,
    changedByName: update.changedBy.name,
  }))

  return { total, open, inProgress, resolved, urgent, categoryBreakdown, recentIssues, recentlyResolved, recentActivity }
}
