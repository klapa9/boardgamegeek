import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { digest, limitAttempts, newToken, setBrowserToken, validToken } from '@/lib/session-access';
import { sessionPath } from '@/lib/session-link';

export async function POST(request: Request) {
  const limited = limitAttempts('redeem-recovery', 10, 1000);
  if (limited) return limited;
  const { token } = await request.json().catch(() => ({}));
  const failure = () => NextResponse.json({ error: 'De herstellink is verlopen of al gebruikt.' }, { status: 404 });
  if (typeof token !== 'string' || !validToken(token)) return failure();
  const recoveryHash = digest(token);
  const player = await prisma.player.findUnique({ where: { recoveryHash }, include: { session: { select: { title: true } } } });
  if (!player) return failure();
  const fresh = newToken();
  const redeemed = await prisma.player.updateMany({ where: { id: player.id, userProfileId: null, recoveryHash, recoveryExpiresAt: { gt: new Date() } },
    data: { guestTokenHash: digest(fresh), recoveryHash: null, recoveryExpiresAt: null } });
  if (!redeemed.count) return failure();
  const response = NextResponse.json({ path: sessionPath(player.sessionId, player.session.title) });
  setBrowserToken(response, 'gast', player.sessionId, fresh);
  return response;
}
