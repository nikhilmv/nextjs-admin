import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const modules = await prisma.appModule.findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json(modules)
}