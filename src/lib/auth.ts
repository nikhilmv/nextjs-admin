// In production, replace this with a real database (e.g. Prisma + PostgreSQL)
// This is a simple in-memory store for demonstration purposes

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  password: string // hashed
  role: string
  createdAt: string
}
import { prisma } from './prisma'

// Simulated in-memory user store
const users: User[] = []

export async function findUserByEmail(email: string) {
  try {
    console.log('🗄️  Querying database for:', email)
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                module: true   // ◀── relation name is still 'module' (field name in Permission model)
              }
            }
          }
        }
      }
    })
    console.log('🗄️  Query result:', user ? `found user id=${user.id}` : 'not found')
    return user
  } catch (error) {
    console.error('🗄️  Database query error:', error)
    throw error
  }
}

export async function createUser(data: {
  firstName: string
  lastName:  string
  email:     string
  password:  string
  roleId?:   string
}) {
  return await prisma.user.create({
    data,
    include: {
      role: {
        include: {
          permissions: {
            include: { module: true }
          }
        }
      }
    }
  })
}


export const JWT_SECRET =
  process.env.JWT_SECRET || 'your-secret-key'