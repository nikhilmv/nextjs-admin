import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { findUserByEmail, createUser, JWT_SECRET } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { firstName, lastName, email, password, roleId } = await req.json()

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
    }

    const existing = await findUserByEmail(email)
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await createUser({ firstName, lastName, email, password: hashedPassword, roleId })

    const modules = user.role?.permissions.map(p => ({
      name: p.module.name,
      icon: p.module.icon,
      path: p.module.path,
      order: p.module.order,
    })) ?? []

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role?.name ?? 'user', modules },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    const response = NextResponse.json({ success: true })
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
    })

    return response
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}