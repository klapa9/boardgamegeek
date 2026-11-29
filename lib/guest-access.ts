import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/db';

export const newToken = () => randomBytes(32).toString('base64url');
export const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export const validToken = (value: string | null | undefined): value is string => !!value && /^[\w-]{43}$/.test(value);

export async function existingGuest(sessionId: string, credential: string | null) {
  // De vorige versie gaf mg_guest_ uit. Gebruik die uitsluitend voor een bestaande deelname.
  const legacy = cookies().get('mg_guest_' + sessionId)?.value;
  for (const token of [credential, legacy]) {
    if (!validToken(token)) continue;
    const player = await prisma.player.findFirst({
      where: { sessionId, userProfileId: null, guestTokenHash: digest(token) }
    });
    if (player) return player;
  }
  return null;
}
