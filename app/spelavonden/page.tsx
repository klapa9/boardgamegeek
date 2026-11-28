import { redirect } from 'next/navigation';
import Link from 'next/link';
import { CalendarPlus } from 'lucide-react';
import { prisma } from '@/lib/db';
import { sessionPath } from '@/lib/session-link';
import SessionsOverviewList, { SessionOverviewListItem } from '@/components/SessionsOverviewList';
import { getCurrentUserProfile } from '@/lib/user-profile';
import { privatePageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';
export const metadata = privatePageMetadata;

export default async function SessionsOverviewPage() {
  const viewerProfile = await getCurrentUserProfile();
  if (!viewerProfile) redirect('/sign-in?redirect_url=/spelavonden');
  const sessions = await prisma.session.findMany({
    where: { OR: [{ organizerUserProfileId: viewerProfile.id }, { players: { some: { userProfileId: viewerProfile.id } } }] },
    orderBy: { createdAt: 'desc' },
    include: {
      players: { where: { userProfileId: viewerProfile.id }, select: { id: true } },
      organizer: { select: { displayName: true } },
      dateOptions: { orderBy: { date: 'asc' }, select: { date: true } },
      games: { select: { id: true } },
      ratings: { select: { playerId: true, gameId: true } },
      availability: { select: { playerId: true, day: true, available: true } },
      _count: { select: { players: true, games: true } }
    }
  });

  const sessionItems: SessionOverviewListItem[] = sessions.map((session) => ({
    id: session.id,
    title: session.title,
    isOrganizer: session.organizerUserProfileId === viewerProfile.id,
    viewerPlayerId: session.players[0]?.id ?? null,
    organizerDisplayName: session.organizer?.displayName ?? null,
    chosenDay: session.chosenDay,
    createdAt: session.createdAt.toISOString(),
    dateOptions: session.dateOptions.map((option) => option.date),
    playersCount: session._count.players,
    gamesCount: session._count.games,
    path: sessionPath(session.id, session.title),
    games: session.games.map((game) => ({ id: game.id })),
    ratings: session.ratings.map((rating) => ({ playerId: rating.playerId, gameId: rating.gameId })),
    availability: session.availability.map((item) => ({ playerId: item.playerId, day: item.day, available: item.available }))
  }));

  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Brussels' }).format(new Date());
  const groups = [
    { label: 'Binnenkort aan tafel', items: sessionItems.filter(s => s.chosenDay && s.chosenDay >= today) },
    { label: 'Datum prikken', items: sessionItems.filter(s => !s.chosenDay) },
    { label: 'Voorbije avonden', items: sessionItems.filter(s => s.chosenDay && s.chosenDay < today) }
  ];
  return (
    <main className="app-shell">
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 pb-16">
        <header className="page-card page-card-lime p-5 sm:p-6">
          <Link href="/" className="neo-button neo-button-ghost text-sm">{'<-'} Terug naar start</Link>
          <p className="page-chip mt-4 w-fit">Overzicht</p>
          <h1 className="mt-4 font-poster text-4xl uppercase leading-none text-slate-950 sm:text-5xl">Mijn spelavonden</h1>
          <p className="mt-3 text-slate-700">Overzicht van je eerdere spelmomenten, gesorteerd op aanmaakdatum met de nieuwste bovenaan.</p>
          <Link href="/spelavond?nieuw=1" className="neo-button neo-button-primary mt-5">
            <CalendarPlus size={18} />
            Nieuwe spelavond maken
          </Link>
        </header>

        <section className="page-card p-5">
          {!sessionItems.length && (
            <p className="neo-muted-panel text-center text-slate-500">Hier verschijnen de avonden die je organiseert of waaraan je met je account deelneemt.</p>
          )}

          {groups.filter(group => group.items.length).map(group => <section key={group.label} className="mb-6"><h2 className="font-poster mb-3 text-2xl">{group.label}</h2><SessionsOverviewList sessions={group.items} /></section>)}
        </section>
      </div>
    </main>
  );
}
