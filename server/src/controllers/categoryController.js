import { asyncHandler } from '../utils/asyncHandler.js'
import { sendSuccess } from '../utils/apiResponse.js'
import * as categoryService from '../services/categoryService.js'

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.listCategories()
  sendSuccess(res, categories)
})
