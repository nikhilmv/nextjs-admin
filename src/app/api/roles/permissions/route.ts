import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const { roleId, moduleIds } = await req.json()

  // Delete old permissions for this role
  await prisma.permission.deleteMany({ where: { roleId } })

  // Insert new ones
  await prisma.permission.createMany({
    data: moduleIds.map((moduleId: string) => ({ roleId, moduleId })),
  })

  return NextResponse.json({ success: true })
}