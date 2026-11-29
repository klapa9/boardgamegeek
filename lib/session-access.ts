import { digest, existingGuest, validToken } from './guest-access';
export { digest, newToken, validToken } from './guest-access';
import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma } from './db';
import { getCurrentUserProfile } from './user-profile';
import { siteConfig } from './seo';

const secure = new URL(siteConfig.url).protocol === 'https:';
export const unavailable = () => NextResponse.json({ error: 'Deze spelavond is niet beschikbaar. Vraag de organisator om een nieuwe uitnodiging.' }, { status: 404 });

function cookieName(kind: 'gast' | 'invite', id: string) {
  return (secure ? '__Host-' : '') + 'vg-' + kind + '-' + id;
}
export function browserToken(kind: 'gast' | 'invite', id: string) {
  const token = cookies().get(cookieName(kind, id))?.value;
  return validToken(token) ? token : null;
}
export function setBrowserToken(response: NextResponse, kind: 'gast' | 'invite', id: string, value: string) {
  response.cookies.set(cookieName(kind, id), value, { secure, httpOnly: true, sameSite: 'lax', path: '/', maxAge: 86400 * 90 });
}

export async function sessionAccess(id: string) {
  const [profile, session] = await Promise.all([getCurrentUserProfile(), prisma.session.findUnique({ where: { id } })]);
  if (!session) return null;
  const accountPlayer = profile ? await prisma.player.findUnique({
    where: { sessionId_userProfileId: { sessionId: id, userProfileId: profile.id } }
  }) : null;
  const guest = accountPlayer ? null : await existingGuest(id, browserToken('gast', id));
  const player = profile ? accountPlayer : guest;
  const organizer = !!profile && session.organizerUserProfileId === profile.id;
  const access = { session, profile, player, organizer, claimableGuest: profile && !accountPlayer ? guest : null };
  if (organizer || player || access.claimableGuest) return access;
  const invite = browserToken('invite', id);
  if (!invite) return null;
  const active = await prisma.sessionInvitation.findFirst({
    where: { sessionId: id, tokenHash: digest(invite), revokedAt: null, expiresAt: { gt: new Date() } }, select: { id: true }
  });
  return active ? access : null;
}

// Per proces voor de huidige VPS met één appcontainer.
// De app luistert alleen op 127.0.0.1 achter nginx, dus X-Real-IP (door nginx gezet) is betrouwbaar.
const attempts = new Map<string, { since: number; count: number }>();
function countAttempt(key: string, max: number, now: number) {
  const entry = attempts.get(key) ?? { since: now, count: 0 };
  if (entry.count >= max) return false;
  attempts.set(key, { ...entry, count: entry.count + 1 });
  return true;
}
function clientKey() {
  return headers().get('x-real-ip')?.trim() || 'onbekend';
}
/**
 * Beperkt pogingen per bezoeker (max per minuut), met een ruim globaal plafond (ceiling)
 * zodat één bezoeker niet iedereen kan blokkeren.
 */
export function limitAttempts(key: string, max: number, ceiling = max * 20) {
  const now = Date.now();
  for (const [id, entry] of attempts) if (now - entry.since >= 60000) attempts.delete(id);
  const allowed = countAttempt(key + '|' + clientKey(), max, now) && countAttempt(key + '|*', ceiling, now);
  if (!allowed) return NextResponse.json({ error: 'Probeer over een minuut opnieuw.' }, { status: 429, headers: { 'Retry-After': '60' } });
  return null;
}
