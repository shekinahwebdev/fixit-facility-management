// Category names are dynamic (fetched from GET /api/categories); only the
// Priority/Status enums are fixed values shared with the Prisma schema.

export const PRIORITIES = [
  { id: 'LOW', name: 'Low' },
  { id: 'MEDIUM', name: 'Medium' },
  { id: 'HIGH', name: 'High' },
  { id: 'URGENT', name: 'Urgent' },
]

export const STATUSES = [
  { id: 'OPEN', name: 'Open' },
  { id: 'IN_PROGRESS', name: 'In Progress' },
  { id: 'RESOLVED', name: 'Resolved' },
]

export const STATUS_LABEL = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
}

export const PRIORITY_LABEL = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
}
