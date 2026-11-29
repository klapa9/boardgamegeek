import { sessionAccess, unavailable } from '@/lib/session-access';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { serializeRating } from '@/lib/serializers';
import { syncStoredUserGameRating } from '@/lib/user-game-ratings';
import { syncStoredWebsiteRating } from '@/lib/website-rating';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const body = await request.json().catch(() => ({}));
  const playerId = String(body.player_id ?? '').trim();
  const access = await sessionAccess(params.id);
  if (!access) return unavailable();
  if (!access.player || access.player.id !== playerId) {
    return NextResponse.json({ error: 'Je kunt alleen als jezelf reageren.' }, { status: 403 });
  }
  if (access.session.chosenGameId || access.session.gameSelectionMode === 'no_preselect') {
    return NextResponse.json({ error: 'De spelstemming is gesloten.' }, { status: 409 });
  }
  const gameId = String(body.game_id ?? '').trim();
  const score = Number(body.score);

  if (!playerId || !gameId || !Number.isInteger(score) || score < 0 || score > 10) {
    return NextResponse.json({ error: 'Score moet een geheel getal van 0 tot 10 zijn.' }, { status: 400 });
  }

  const player = access.player;
  const game = await prisma.game.findFirst({
    where: {
      id: gameId,
      sessionId: params.id
    },
    select: {
      id: true,
      bggId: true,
      title: true,
      yearPublished: true,
      thumbnailUrl: true,
      imageUrl: true
    }
  });

  if (!game) {
    return NextResponse.json({ error: 'Spel niet gevonden voor deze sessie.' }, { status: 404 });
  }

  const rating = await prisma.$transaction(async (tx) => {
    const savedRating = await tx.rating.upsert({
      where: { playerId_gameId: { playerId, gameId } },
      update: { score },
      create: { sessionId: params.id, playerId, gameId, score }
    });

    await syncStoredWebsiteRating(tx, {
      bggId: game.bggId,
      title: game.title
    });

    if (player.userProfileId) {
      await syncStoredUserGameRating(tx, {
        userProfileId: player.userProfileId,
        bggId: game.bggId,
        title: game.title,
        yearPublished: game.yearPublished,
        thumbnailUrl: game.thumbnailUrl,
        imageUrl: game.imageUrl
      });
    }

    return savedRating;
  });

  return NextResponse.json({ rating: serializeRating(rating) });
}
