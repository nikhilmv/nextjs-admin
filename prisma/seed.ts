import * as dotenv from 'dotenv'
import * as path from 'path'

dotenv.config({ path: path.resolve(process.cwd(), '.env') })

console.log('DATABASE_URL:', process.env.DATABASE_URL ? '✅ loaded' : '❌ missing')

import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/index.js'
import bcrypt from 'bcryptjs'

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set in .env file')
  }

  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
  const prisma  = new PrismaClient({ adapter })

  await prisma.$connect()
  console.log('✅ Database connected')
  console.log('🌱 Seeding...')

  // Create AppModules
  const modules = await Promise.all([
    prisma.appModule.upsert({ where: { name: 'Overview'  }, update: {}, create: { name: 'Overview',  icon: '⬡', path: '/dashboard',          order: 1 } }),
    prisma.appModule.upsert({ where: { name: 'Analytics' }, update: {}, create: { name: 'Analytics', icon: '◈', path: '/dashboard/analytics', order: 2 } }),
    prisma.appModule.upsert({ where: { name: 'Users'     }, update: {}, create: { name: 'Users',     icon: '◉', path: '/dashboard/users',     order: 3 } }),
    prisma.appModule.upsert({ where: { name: 'Roles'     }, update: {}, create: { name: 'Roles',     icon: '◫', path: '/dashboard/roles',     order: 4 } }),
    prisma.appModule.upsert({ where: { name: 'Projects'  }, update: {}, create: { name: 'Projects',  icon: '◳', path: '/dashboard/projects',  order: 5 } }),
    prisma.appModule.upsert({ where: { name: 'Settings'  }, update: {}, create: { name: 'Settings',  icon: '◪', path: '/dashboard/settings',  order: 6 } }),
  ])
  console.log('✅ Modules created')

  // Create roles
  const superAdmin = await prisma.role.upsert({ where: { name: 'Super Admin' }, update: {}, create: { name: 'Super Admin' } })
  const manager    = await prisma.role.upsert({ where: { name: 'Manager'     }, update: {}, create: { name: 'Manager'     } })
  const editor     = await prisma.role.upsert({ where: { name: 'Editor'      }, update: {}, create: { name: 'Editor'      } })
  const viewer     = await prisma.role.upsert({ where: { name: 'Viewer'      }, update: {}, create: { name: 'Viewer'      } })
  console.log('✅ Roles created')

  // Super Admin — all modules
  for (const mod of modules) {
    await prisma.permission.upsert({
      where:  { roleId_moduleId: { roleId: superAdmin.id, moduleId: mod.id } },
      update: {},
      create: { roleId: superAdmin.id, moduleId: mod.id },
    })
  }

  // Manager — Overview, Analytics, Users, Projects
  for (const mod of modules.filter(m => ['Overview', 'Analytics', 'Users', 'Projects'].includes(m.name))) {
    await prisma.permission.upsert({
      where:  { roleId_moduleId: { roleId: manager.id, moduleId: mod.id } },
      update: {},
      create: { roleId: manager.id, moduleId: mod.id },
    })
  }

  // Editor — Overview, Projects
  for (const mod of modules.filter(m => ['Overview', 'Projects'].includes(m.name))) {
    await prisma.permission.upsert({
      where:  { roleId_moduleId: { roleId: editor.id, moduleId: mod.id } },
      update: {},
      create: { roleId: editor.id, moduleId: mod.id },
    })
  }

  // Viewer — Overview only
  await prisma.permission.upsert({
    where:  { roleId_moduleId: { roleId: viewer.id, moduleId: modules[0].id } },
    update: {},
    create: { roleId: viewer.id, moduleId: modules[0].id },
  })
  console.log('✅ Permissions created')

  // Create default super admin user
  const hashed = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where:  { email: 'admin@admin.com' },
    update: {},
    create: {
      firstName: 'Super',
      lastName:  'Admin',
      email:     'admin@admin.com',
      password:  hashed,
      roleId:    superAdmin.id,
    },
  })
  console.log('✅ Admin user created')
  console.log('')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📧 Email:    admin@admin.com')
  console.log('🔑 Password: admin123')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━')

  await prisma.$disconnect()
}

main().catch(e => {
  console.error('❌ Seed failed:', e)
  process.exit(1)
})