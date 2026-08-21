import { z } from 'zod'

export const PRIORITY_VALUES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
export const STATUS_VALUES = ['OPEN', 'IN_PROGRESS', 'RESOLVED']

const title = z
  .string({ message: 'Title is required.' })
  .trim()
  .min(5, 'Title must be at least 5 characters.')
  .max(150, 'Title must be at most 150 characters.')

const description = z
  .string({ message: 'Description is required.' })
  .trim()
  .min(10, 'Description must be at least 10 characters.')
  .max(2000, 'Description must be at most 2000 characters.')

const location = z
  .string({ message: 'Location is required.' })
  .trim()
  .min(3, 'Location must be at least 3 characters.')
  .max(150, 'Location must be at most 150 characters.')

const categoryId = z.string({ message: 'Category is required.' }).min(1, 'Category is required.')

const priority = z.enum(PRIORITY_VALUES, { message: 'Priority must be one of LOW, MEDIUM, HIGH, URGENT.' })

const status = z.enum(STATUS_VALUES, { message: 'Status must be one of OPEN, IN_PROGRESS, RESOLVED.' })

// Multer parses the "image" field into req.file separately — it never
// reaches req.body, so there is no imageKey/imageUrl field here for a
// client to set directly. removeImage is the one image-related signal a
// text-only edit can send: "clear the existing image, no replacement."
const removeImage = z.enum(['true', 'false']).optional()

export const idParamSchema = z.object({
  id: z.string().min(1, 'A valid id is required.'),
})

export const createIssueSchema = z.object({ title, description, location, categoryId, priority }).strict()

export const updateIssueSchema = z
  .object({
    title: title.optional(),
    description: description.optional(),
    location: location.optional(),
    categoryId: categoryId.optional(),
    priority: priority.optional(),
    removeImage,
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, { message: 'At least one field must be provided.' })

export const issueQuerySchema = z.object({
  status: z.enum(STATUS_VALUES).optional(),
  priority: z.enum(PRIORITY_VALUES).optional(),
  category: z.string().min(1).optional(),
  search: z.string().trim().max(150).optional(),
  sort: z.enum(['newest', 'oldest', 'priority']).optional().default('newest'),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
})

export const updateStatusSchema = z
  .object({
    status,
    note: z.string().trim().max(1000).optional(),
  })
  .strict()

export const updatePrioritySchema = z
  .object({
    priority,
  })
  .strict()

export const addUpdateNoteSchema = z
  .object({
    note: z.string().trim().min(1, 'Note cannot be empty.').max(1000, 'Note must be at most 1000 characters.'),
  })
  .strict()
