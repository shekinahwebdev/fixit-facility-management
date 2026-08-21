import { sendSuccess } from '../utils/apiResponse.js'

export function getHealth(req, res) {
  sendSuccess(res, null, { message: 'FixIt API is running' })
}
