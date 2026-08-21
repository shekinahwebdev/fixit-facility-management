import { prisma } from '../config/prisma.js'

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { name: 'asc' } })
}
