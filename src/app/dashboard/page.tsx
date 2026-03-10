import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '@/lib/auth'
import DashboardClient from './DashboardClient'

interface JwtPayload {
  userId:  string
  email:   string
  role:    string
  modules: { name: string; icon: string; path: string; order: number }[]
}

async function getUser(): Promise<JwtPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth-token')?.value
  if (!token) return null
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}

export default async function DashboardPage() {
  const user = await getUser()
  if (!user) redirect('/login')
  return <DashboardClient user={user} />
}