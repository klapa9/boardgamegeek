import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { digest, limitAttempts, newToken, sessionAccess, unavailable } from '@/lib/session-access';
import { siteConfig } from '@/lib/seo';

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const access = await sessionAccess(params.id);
  if (!access) return unavailable();
  if (!access.organizer) return NextResponse.json({ error: 'Alleen de organisator kan uitnodigen.' }, { status: 403 });
  const limited = limitAttempts('invite-' + params.id, 10);
  if (limited) return limited;
  const token = newToken();
  const invite = await prisma.sessionInvitation.create({ data: { sessionId: params.id, tokenHash: digest(token), expiresAt: new Date(Date.now() + 90 * 86400000) } });
  return NextResponse.json({ id: invite.id, url: siteConfig.url + '/uitnodiging/' + token }, { status: 201 });
}
