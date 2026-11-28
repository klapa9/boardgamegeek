import { sessionAccess, unavailable } from '@/lib/session-access';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { serializeAvailability } from '@/lib/serializers';

function normalizeDate(value: unknown) {
  const date = String(value ?? '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
}

function normalizeAvailability(value: unknown) {
  if (value === true || value === false || value === null) return value;
  return undefined;
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const body = await request.json().catch(() => ({}));
  const playerId = String(body.player_id ?? '').trim();
  const access = await sessionAccess(params.id);
  if (!access) return unavailable();
  if (!access.player || access.player.id !== playerId) {
    return NextResponse.json({ error: 'Je kunt alleen als jezelf reageren.' }, { status: 403 });
  }
  if (access.session.locked && body.day !== access.session.chosenDay) {
    return NextResponse.json({ error: 'De datum ligt vast.' }, { status: 409 });
  }
  const day = normalizeDate(body.day);
  const available = normalizeAvailability(body.available);

  if (!playerId || !day || available === undefined) return NextResponse.json({ error: 'Ongeldige beschikbaarheid.' }, { status: 400 });

  const item = await prisma.$transaction(async tx => {
    // Hou deze datum vast tot de stem opgeslagen is, ook wanneer de organisator ze tegelijk verwijdert.
    const dates = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "SessionDateOption" WHERE "sessionId" = ${params.id} AND date = ${day} FOR SHARE`;
    if (!dates.length) return null;
    return tx.availability.upsert({
      where: { playerId_day: { playerId, day } },
      update: { available }, create: { sessionId: params.id, playerId, day, available }
    });
  });
  if (!item) return NextResponse.json({ error: 'Deze datum staat niet tussen de voorstellen.' }, { status: 400 });
  return NextResponse.json({ availability: serializeAvailability(item) });
}
