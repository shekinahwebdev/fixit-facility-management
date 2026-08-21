// Multer configured for in-memory buffering only — nothing ever touches
// local disk. issueController hands the buffer straight to s3Service.
import multer from 'multer'
import { ApiError } from '../utils/ApiError.js'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(ApiError.badRequest('Unsupported image type. Use JPEG, PNG, or WEBP.'))
    return
  }
  cb(null, true)
}

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter,
})
