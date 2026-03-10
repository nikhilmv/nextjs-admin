import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const roles = await prisma.role.findMany({
    include: { permissions: { include: { module: true } } },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json(roles)
}

export async function POST(req: NextRequest) {
  const { name } = await req.json()
  if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 })
  const role = await prisma.role.create({ data: { name } })
  return NextResponse.json(role)
}