import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

// Local demo password for every seeded account. Documented here on purpose —
// these are throwaway local accounts, never used in a deployed environment.
const DEMO_PASSWORD = 'Password123!'

const daysAgo = (d) => new Date(Date.now() - d * 86400000)
const hoursAgo = (h) => new Date(Date.now() - h * 3600000)

async function main() {
  console.log('Clearing existing data…')
  await prisma.issueUpdate.deleteMany()
  await prisma.issue.deleteMany()
  await prisma.category.deleteMany()
  await prisma.user.deleteMany()

  console.log('Seeding users…')
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)

  const [admin, sarah, marcus, priya, james] = await Promise.all([
    prisma.user.create({ data: { name: 'Dana Whitfield', email: 'admin@fixit.io', passwordHash, role: 'ADMIN' } }),
    prisma.user.create({ data: { name: 'Sarah Chen', email: 'sarah.chen@fixit.io', passwordHash, role: 'USER' } }),
    prisma.user.create({ data: { name: 'Marcus Bell', email: 'marcus.bell@fixit.io', passwordHash, role: 'USER' } }),
    prisma.user.create({ data: { name: 'Priya Nair', email: 'priya.nair@fixit.io', passwordHash, role: 'USER' } }),
    prisma.user.create({ data: { name: 'James O’Connor', email: 'james.oconnor@fixit.io', passwordHash, role: 'USER' } }),
  ])

  console.log('Seeding categories…')
  const categoryDefs = [
    { name: 'Electrical', description: 'Wiring, outlets, panels, and lighting faults' },
    { name: 'Plumbing', description: 'Leaks, clogs, and water supply issues' },
    { name: 'HVAC', description: 'Heating, cooling, and ventilation faults' },
    { name: 'Furniture', description: 'Damaged or unsafe furniture' },
    { name: 'Equipment', description: 'Appliance and equipment failures' },
    { name: 'Network', description: 'Internet and network connectivity problems' },
    { name: 'Cleaning', description: 'Sanitation and cleaning requests' },
    { name: 'Safety', description: 'Hazards and safety concerns' },
    { name: 'Structural', description: 'Building and structural damage' },
    { name: 'Other', description: 'Anything else' },
  ]
  const categories = {}
  for (const def of categoryDefs) {
    categories[def.name] = await prisma.category.create({ data: def })
  }

  console.log('Seeding issues…')
  const issueDefs = [
    {
      title: 'Water leak in second-floor restroom',
      description:
        'Steady drip from the pipe under the sink closest to the window. Water is pooling on the floor and has started seeping toward the hallway carpet.',
      location: 'Building A — 2nd Floor Restroom',
      category: 'Plumbing',
      priority: 'URGENT',
      status: 'IN_PROGRESS',
      reporter: sarah,
      createdAt: daysAgo(2),
    },
    {
      title: 'Broken AC in conference room',
      description: 'The air conditioning unit in the main conference room (Room 214) has stopped cooling entirely.',
      location: 'Building B — Room 214',
      category: 'HVAC',
      priority: 'HIGH',
      status: 'OPEN',
      reporter: marcus,
      createdAt: daysAgo(1),
    },
    {
      title: 'Damaged power outlet near reception',
      description:
        'The double outlet behind the reception desk has a scorch mark and sparks slightly when a plug is inserted.',
      location: 'Building A — Ground Floor Reception',
      category: 'Electrical',
      priority: 'URGENT',
      status: 'OPEN',
      reporter: sarah,
      createdAt: daysAgo(3),
    },
    {
      title: 'Flickering corridor light',
      description: 'The overhead light in the west corridor near the stairwell flickers constantly, likely a failing ballast.',
      location: 'Building A — West Corridor',
      category: 'Electrical',
      priority: 'LOW',
      status: 'RESOLVED',
      reporter: priya,
      createdAt: daysAgo(12),
    },
    {
      title: 'Network point not working',
      description: 'Ethernet jack at desk 14B shows no link light. Confirmed cable and laptop both work elsewhere.',
      location: 'Building C — Desk 14B',
      category: 'Network',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      reporter: james,
      createdAt: daysAgo(4),
    },
    {
      title: 'Broken office chair',
      description: 'Hydraulic lift on the chair at workstation 7 has failed — sinks to the lowest position within minutes.',
      location: 'Building B — Workstation 7',
      category: 'Furniture',
      priority: 'LOW',
      status: 'OPEN',
      reporter: marcus,
      createdAt: daysAgo(6),
    },
    {
      title: 'Cracked window',
      description: 'Hairline crack across the lower pane of the window in the east stairwell, likely thermal stress.',
      location: 'Building A — East Stairwell',
      category: 'Structural',
      priority: 'MEDIUM',
      status: 'OPEN',
      reporter: priya,
      createdAt: daysAgo(5),
    },
    {
      title: 'Overflowing waste bin',
      description: 'The waste bin in the break room on the 3rd floor has not been emptied in several days.',
      location: 'Building A — 3rd Floor Break Room',
      category: 'Cleaning',
      priority: 'MEDIUM',
      status: 'RESOLVED',
      reporter: sarah,
      createdAt: daysAgo(8),
    },
    {
      title: 'Ceiling panel damage',
      description: 'A ceiling tile near the elevator lobby has a brown water stain and appears to be sagging slightly.',
      location: 'Building C — Elevator Lobby',
      category: 'Structural',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      reporter: james,
      createdAt: daysAgo(7),
    },
    {
      title: 'Faulty hallway motion sensor',
      description: 'The motion-activated light in the 4th floor hallway stays off even with movement directly beneath it.',
      location: 'Building B — 4th Floor Hallway',
      category: 'Electrical',
      priority: 'LOW',
      status: 'OPEN',
      reporter: marcus,
      createdAt: daysAgo(3),
    },
    {
      title: 'Missing exit sign illumination',
      description: 'The illuminated exit sign above the 1st floor fire extinguisher cabinet is not lit.',
      location: 'Building B — 1st Floor Hallway',
      category: 'Safety',
      priority: 'HIGH',
      status: 'OPEN',
      reporter: james,
      createdAt: daysAgo(2),
    },
    {
      title: 'Printer jamming on every job',
      description: 'The shared printer on the 2nd floor jams consistently after 2–3 pages regardless of paper tray.',
      location: 'Building C — 2nd Floor Print Room',
      category: 'Equipment',
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      reporter: marcus,
      createdAt: daysAgo(3),
    },
    {
      title: 'Low water pressure in kitchenette',
      description: 'The cold tap in the 4th floor kitchenette has noticeably weak pressure compared to other floors.',
      location: 'Building A — 4th Floor Kitchenette',
      category: 'Plumbing',
      priority: 'LOW',
      status: 'RESOLVED',
      reporter: priya,
      createdAt: daysAgo(20),
    },
    {
      title: 'Loose handrail on main staircase',
      description: 'The handrail on the main staircase between floors 1 and 2 wobbles noticeably when gripped.',
      location: 'Building A — Main Staircase',
      category: 'Safety',
      priority: 'URGENT',
      status: 'RESOLVED',
      reporter: priya,
      createdAt: daysAgo(15),
    },
  ]

  for (const def of issueDefs) {
    const issue = await prisma.issue.create({
      data: {
        title: def.title,
        description: def.description,
        location: def.location,
        priority: def.priority,
        status: def.status,
        categoryId: categories[def.category].id,
        userId: def.reporter.id,
        createdAt: def.createdAt,
        updatedAt: def.createdAt,
      },
    })

    // Every issue starts with a submission record.
    await prisma.issueUpdate.create({
      data: {
        issueId: issue.id,
        changedById: def.reporter.id,
        oldStatus: null,
        newStatus: 'OPEN',
        note: 'Issue submitted.',
        createdAt: def.createdAt,
      },
    })

    // Give non-OPEN issues a plausible history leading to their current status.
    if (def.status === 'IN_PROGRESS') {
      const progressedAt = hoursAgo(Math.random() * 40 + 4)
      await prisma.issueUpdate.create({
        data: {
          issueId: issue.id,
          changedById: admin.id,
          oldStatus: 'OPEN',
          newStatus: 'IN_PROGRESS',
          note: 'Assigned to maintenance staff for follow-up.',
          createdAt: progressedAt,
        },
      })
      await prisma.issue.update({ where: { id: issue.id }, data: { updatedAt: progressedAt } })
    }

    if (def.status === 'RESOLVED') {
      const progressedAt = new Date(def.createdAt.getTime() + 86400000)
      const resolvedAt = new Date(def.createdAt.getTime() + 2 * 86400000)
      await prisma.issueUpdate.create({
        data: {
          issueId: issue.id,
          changedById: admin.id,
          oldStatus: 'OPEN',
          newStatus: 'IN_PROGRESS',
          note: 'Maintenance staff dispatched.',
          createdAt: progressedAt,
        },
      })
      await prisma.issueUpdate.create({
        data: {
          issueId: issue.id,
          changedById: admin.id,
          oldStatus: 'IN_PROGRESS',
          newStatus: 'RESOLVED',
          note: 'Repair completed and verified on-site.',
          createdAt: resolvedAt,
        },
      })
      await prisma.issue.update({ where: { id: issue.id }, data: { updatedAt: resolvedAt } })
    }
  }

  console.log('Seed complete.')
  console.log(`Demo password for all accounts: ${DEMO_PASSWORD}`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
