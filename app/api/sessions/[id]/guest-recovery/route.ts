import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { digest, limitAttempts, newToken, sessionAccess, unavailable } from '@/lib/session-access';
import { siteConfig } from '@/lib/seo';

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const access = await sessionAccess(params.id);
  if (!access) return unavailable();
  if (!access.player || access.profile) return NextResponse.json({ error: 'Alleen een deelnemende gast kan de eigen reactie herstellen.' }, { status: 403 });
  const limited = limitAttempts('recovery-' + access.player.id, 5);
  if (limited) return limited;
  const token = newToken();
  const days = Number(process.env.GUEST_RECOVERY_DAYS ?? 7);
  const updated = await prisma.player.updateMany({ where: { id: access.player.id, guestTokenHash: access.player.guestTokenHash }, data: {
    recoveryHash: digest(token), recoveryExpiresAt: new Date(Date.now() + (Number.isInteger(days) && days > 0 && days <= 30 ? days : 7) * 86400000)
  } });
  return updated.count ? NextResponse.json({ url: siteConfig.url + '/gast/herstel#' + token }, { status: 201 }) : unavailable();
}
