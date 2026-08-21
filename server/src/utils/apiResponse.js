export function sendSuccess(res, data, meta = {}, statusCode = 200) {
  res.status(statusCode).json({ success: true, data, ...meta })
}

export function sendCreated(res, data, meta = {}) {
  sendSuccess(res, data, meta, 201)
}
