import { Prisma } from '@prisma/client'
import multer from 'multer'
import { ApiError } from '../utils/ApiError.js'
import { env } from '../config/env.js'

const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: 'Image must be smaller than 5 MB.',
  LIMIT_UNEXPECTED_FILE: 'Unexpected file field.',
}

export function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`))
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Something went wrong.'
  let details = err.details

  if (err instanceof multer.MulterError) {
    statusCode = 400
    message = MULTER_MESSAGES[err.code] || 'Could not process the uploaded file.'
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409
      const field = err.meta?.target?.join?.(', ') || 'field'
      message = `A record with this ${field} already exists.`
    } else if (err.code === 'P2025') {
      statusCode = 404
      message = 'Resource not found.'
    } else if (err.code === 'P2003') {
      statusCode = 400
      message = 'This action references a resource that does not exist.'
    } else {
      statusCode = 400
      message = 'Database request could not be processed.'
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400
    message = 'Invalid data sent to the database.'
  }

  if (!env.isProduction && statusCode === 500) {
    console.error(err)
  }

  const body = { success: false, message }
  if (details) body.details = details
  if (!env.isProduction && statusCode === 500) body.stack = err.stack

  res.status(statusCode).json(body)
}
