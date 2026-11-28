import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { sessionAccess, unavailable } from '@/lib/session-access';

export async function DELETE(_: Request, { params }: { params: { id: string; inviteId: string } }) {
  const access = await sessionAccess(params.id);
  if (!access) return unavailable();
  if (!access.organizer) return NextResponse.json({ error: 'Alleen de organisator kan uitnodigingen intrekken.' }, { status: 403 });
  const result = await prisma.sessionInvitation.updateMany({ where: { id: params.inviteId, sessionId: params.id }, data: { revokedAt: new Date() } });
  return result.count ? new NextResponse(null, { status: 204 }) : unavailable();
}
