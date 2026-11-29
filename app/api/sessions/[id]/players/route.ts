import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { browserToken, digest, sessionAccess, unavailable } from '@/lib/session-access';
import { serializePlayer } from '@/lib/serializers';
import { syncStoredUserGameRatingsForPlayer } from '@/lib/user-game-ratings';

type Context = { params: { id: string } };

export async function POST(request: Request, { params }: Context) {
  const access = await sessionAccess(params.id);
  if (!access) return unavailable();
  const profile = access.profile;
  if (profile) {
    const player = await prisma.$transaction(async tx => {
      if (access.claimableGuest) {
        // Gelijktijdig bewezen account én gastcredential. Verwijder oude herstelrechten bij de koppeling.
        const linked = await tx.player.updateMany({
          where: { id: access.claimableGuest.id, sessionId: params.id, userProfileId: null, guestTokenHash: access.claimableGuest.guestTokenHash },
          data: { userProfileId: profile.id, name: profile.displayName, guestTokenHash: null, recoveryHash: null, recoveryExpiresAt: null }
        });
        if (!linked.count) {
          const concurrent = await tx.player.findUnique({ where: { sessionId_userProfileId: { sessionId: params.id, userProfileId: profile.id } } });
          if (!concurrent) return null;
        }
      }
      const row = await tx.player.upsert({
        where: { sessionId_userProfileId: { sessionId: params.id, userProfileId: profile.id } },
        create: { sessionId: params.id, userProfileId: profile.id, name: profile.displayName }, update: { name: profile.displayName }
      });
      await syncStoredUserGameRatingsForPlayer(tx, row.id, profile.id);
      return row;
    });
    return player ? NextResponse.json({ player: serializePlayer(player) }) : unavailable();
  }
  if (access.player) return NextResponse.json({ player: serializePlayer(access.player) });
  const credential = browserToken('gast', params.id);
  if (!credential) return unavailable();
  const body = await request.json().catch(() => ({}));
  const name = String(body.name ?? '').trim();
  if (!name || name.length > 100) return NextResponse.json({ error: 'Vul een naam van maximaal 100 tekens in.' }, { status: 400 });
  const guestTokenHash = digest(credential);
  const player = await prisma.player.upsert({ where: { guestTokenHash }, update: { guestTokenHash }, create: { name, sessionId: params.id, guestTokenHash } });
  if (player.sessionId !== params.id) return unavailable();
  return NextResponse.json({ player: serializePlayer(player) });
}

export async function PATCH(request: Request, { params }: Context) {
  const access = await sessionAccess(params.id);
  if (!access) return unavailable();
  const body = await request.json().catch(() => ({}));
  if (!access.player || access.profile || access.player.id !== body.player_id) return NextResponse.json({ error: 'Je kunt alleen je eigen gastnaam wijzigen.' }, { status: 403 });
  const name = String(body.name ?? '').trim();
  if (!name || name.length > 100) return NextResponse.json({ error: 'Vul een naam van maximaal 100 tekens in.' }, { status: 400 });
  const player = await prisma.player.update({ where: { id: access.player.id }, data: { name } });
  return NextResponse.json({ player: serializePlayer(player) });
}
