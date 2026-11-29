import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { browserToken, digest, limitAttempts, newToken, setBrowserToken, validToken } from '@/lib/session-access';
import { sessionPath } from '@/lib/session-link';
import { siteConfig } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export async function GET(_: Request, { params }: { params: { token: string } }) {
  const limited = limitAttempts('open-invite', 30, 3000);
  if (limited) return limited;
  const invitation = validToken(params.token) && await prisma.sessionInvitation.findFirst({
    where: { tokenHash: digest(params.token), revokedAt: null, expiresAt: { gt: new Date() } }, include: { session: { select: { title: true } } }
  });
  if (!invitation) return new NextResponse('Deze uitnodiging is verlopen of ingetrokken. Vraag de organisator een nieuwe link.', { status: 404 });
  const id = invitation.sessionId;
  const response = NextResponse.redirect(new URL(sessionPath(id, invitation.session.title), siteConfig.url), 303);
  setBrowserToken(response, 'invite', id, params.token);
  if (!browserToken('gast', id)) setBrowserToken(response, 'gast', id, newToken());
  return response;
}
