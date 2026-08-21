// Reusable S3 storage service — the only file in the app that talks to AWS.
// Controllers and issueService never touch the AWS SDK directly.
//
// Credentials: the S3Client below is constructed with only a region, no
// explicit credentials block. The AWS SDK v3's default credential provider
// chain fills that in automatically — env vars (AWS_ACCESS_KEY_ID /
// AWS_SECRET_ACCESS_KEY, loaded from .env via dotenv in config/env.js) for
// local dev, or the EC2 instance's attached IAM role in production. That
// means this file needs zero changes when FixIt moves to EC2 — just don't
// set the access-key env vars there, and attach a role instead.

import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import crypto from 'crypto'
import path from 'path'
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

const SIGNED_URL_EXPIRES_SECONDS = 15 * 60 // 15 minutes

let cachedClient = null

// Turns an AWS SDK error into (a) a safe, specific line for the server
// console — the AWS exception name only, never err.message, since some AWS
// error messages can echo back the access key id — and (b) a short,
// non-sensitive code the client response can include. This is deliberately
// a different failure mode from isConfigured() returning false: "S3 isn't
// set up" and "S3 rejected this request" are different problems and should
// never be reported with the same message.
function describeS3Error(err) {
  const code = err?.name || 'Unknown'
  const hints = {
    AccessDenied: 'IAM policy does not grant this action on this bucket/prefix.',
    InvalidAccessKeyId: 'AWS_ACCESS_KEY_ID does not match any AWS account.',
    SignatureDoesNotMatch: 'AWS_SECRET_ACCESS_KEY is incorrect for this access key.',
    NoSuchBucket: 'AWS_S3_BUCKET_NAME does not exist in this AWS account/region.',
    PermanentRedirect: 'AWS_REGION does not match the bucket\'s actual region.',
    NetworkingError: 'Could not reach AWS — check network connectivity.',
    TimeoutError: 'Request to AWS timed out — check network connectivity.',
  }
  return { code, hint: hints[code] || 'See the AWS error name above for detail.' }
}

export function isConfigured() {
  return Boolean(env.awsRegion && env.awsBucket)
}

function getClient() {
  if (!isConfigured()) return null
  if (!cachedClient) {
    cachedClient = new S3Client({ region: env.awsRegion })
  }
  return cachedClient
}

function sanitizeFilename(originalName) {
  const ext = path.extname(originalName).toLowerCase()
  const base = path.basename(originalName, ext)
  const safeBase = base.replace(/[^a-zA-Z0-9-_]+/g, '-').toLowerCase().slice(0, 60) || 'image'
  return `${safeBase}${ext}`
}

// issues/{userId}/{timestamp}-{randomId}-{sanitizedFilename}
function buildObjectKey(userId, originalName) {
  const randomId = crypto.randomBytes(4).toString('hex')
  return `issues/${userId}/${Date.now()}-${randomId}-${sanitizeFilename(originalName)}`
}

export async function uploadIssueImage({ userId, buffer, mimeType, originalName }) {
  const client = getClient()
  if (!client) throw ApiError.badRequest('Image upload is not configured on this server.')

  const key = buildObjectKey(userId, originalName)

  try {
    await client.send(
      new PutObjectCommand({
        Bucket: env.awsBucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
      })
    )
  } catch (err) {
    const { code, hint } = describeS3Error(err)
    console.error(`[s3Service] PutObject failed (${code}): ${hint}`)
    // The AWS error *name* (e.g. "AccessDenied") is safe to surface — it's
    // not a secret — but never relay err.message or any credential detail.
    throw ApiError.badRequest(`Unable to upload image (${code}).`)
  }

  return key
}

// Best-effort cleanup — failures here are logged, not thrown, so a broken S3
// delete never breaks the primary operation (an issue update/delete that
// already succeeded in Postgres).
export async function deleteIssueImage(key) {
  if (!key) return
  const client = getClient()
  if (!client) return

  try {
    await client.send(new DeleteObjectCommand({ Bucket: env.awsBucket, Key: key }))
  } catch (err) {
    const { code, hint } = describeS3Error(err)
    console.error(`[s3Service] DeleteObject failed for "${key}" (${code}): ${hint}`)
  }
}

// Signing is a local crypto operation (no network call), so this is cheap
// enough to call for every issue in a list response.
export async function getSignedImageUrl(key) {
  if (!key) return null
  const client = getClient()
  if (!client) return null

  try {
    return await getSignedUrl(client, new GetObjectCommand({ Bucket: env.awsBucket, Key: key }), {
      expiresIn: SIGNED_URL_EXPIRES_SECONDS,
    })
  } catch (err) {
    const { code, hint } = describeS3Error(err)
    console.error(`[s3Service] Failed to sign URL for "${key}" (${code}): ${hint}`)
    return null
  }
}
