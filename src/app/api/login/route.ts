import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { findUserByEmail, JWT_SECRET } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    
    const { email, password } = await req.json()
    console.log('🔐 Login attempt:', email)

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Find user
    console.log('🔍 Finding user...')
    const user = await findUserByEmail(email)
    console.log('👤 User found:', user ? 'yes' : 'no')

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check password
    console.log('🔑 Checking password...')
    const match = await bcrypt.compare(password, user.password)
    console.log('🔑 Password match:', match)

    if (!match) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Build modules from permissions
    console.log('📦 User role:', user.role)
    console.log('📦 Permissions:', JSON.stringify(user.role?.permissions, null, 2))

    const modules = user.role?.permissions.map(p => ({
      name:  p.module.name,
      icon:  p.module.icon,
      path:  p.module.path,
      order: p.module.order,
    })) ?? []

    console.log('📦 Modules built:', modules.length)

    // Create JWT
    const token = jwt.sign(
      {
        userId:  user.id,
        email:   user.email,
        role:    user.role?.name ?? 'user',
        modules,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    console.log('✅ JWT created')

    const response = NextResponse.json({ success: true })
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge:   60 * 60 * 24 * 7,
    })

    return response

  } catch (error) {
    // This will print the REAL error in your terminal
    console.error('❌ Login error full details:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}