// Client-side pre-validation for issue images, mirroring the backend's
// rules (server/src/middleware/upload.js) so bad files are rejected
// instantly instead of round-tripping to the API first. The backend is the
// authority — this is just a fast, friendly first check.

export function isValidImage(file) {
  if (!file) return true
  const validTypes = ['image/jpeg', 'image/png', 'image/webp']
  const maxSizeBytes = 5 * 1024 * 1024
  return validTypes.includes(file.type) && file.size <= maxSizeBytes
}
