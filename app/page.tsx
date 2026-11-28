import Image from 'next/image';
import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { CalendarDays, Dices, Send, ArrowRight } from 'lucide-react';
import FeedbackRequestForm from '@/components/FeedbackRequestForm';
import { isCurrentUserAdmin } from '@/lib/admin';
import { landingPageCards } from '@/lib/landing-pages';
import { createMetadata, getHomeStructuredData } from '@/lib/seo';

export const metadata = createMetadata({ title: 'Plan je volgende spelavond', path: '/' });

const steps = [
  { icon: CalendarDays, title: 'Prik een datum', text: 'Kies een avond of stel een paar datums voor. Je ziet meteen wanneer je vrienden kunnen.' },
  { icon: Send, title: 'Nodig je vrienden uit', text: 'Deel de uitnodiging in jullie groepschat. Iedereen kan zonder account reageren.' },
  { icon: Dices, title: 'Kies wat op tafel komt', text: 'Stel je favorieten voor en laat de groep stemmen. Of leg als host het spel vooraf vast.' }
];

export default async function Home() {
  const { userId } = await auth();
  const isAdmin = userId ? await isCurrentUserAdmin(userId) : false;
  return <main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(getHomeStructuredData()) }} />
    <section className="vg-hero">
      <div className="vg-wrap vg-hero-grid">
        <div>
          <h1>Plan je volgende <em>spelavond.</em></h1>
          <p>Wie schuift aan, wanneer kan iedereen en welk spel wordt het? Spreek het samen af in My Games.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/spelavond?nieuw=1" className="neo-button neo-button-primary">Plan een spelavond <ArrowRight size={18} /></Link>
            <Link href="/spelavonden" className="vg-outline">Mijn spelavonden</Link>
          </div>
          <small>Gratis voor de host. Je vrienden doen mee via een link.</small>
        </div>
        <Image src="/brand/samen-spelen.webp" alt="Vrienden kijken samen naar hun gsm rond de tafel" width={850} height={650} priority className="vg-hero-photo" sizes="(min-width: 800px) 45vw, 100vw" />
      </div>
    </section>
    <div className="vg-wrap py-12 sm:py-16">
      <h2 className="vg-title">Van plan naar speeltafel</h2>
      <div className="vg-cards">{steps.map(({ icon: Icon, title, text }) => <article key={title} className="page-card p-6">
        <Icon className="mb-4 text-[#a33f25]" aria-hidden="true" /><h3 className="font-poster text-2xl">{title}</h3><p className="mt-2">{text}</p>
      </article>)}</div>
      <section className="vg-collection"><div><h2 className="font-poster text-3xl">Mijn collectie</h2><p>Houd bij welke bordspellen je hebt en kies er eentje voor je volgende avond.</p></div>
        <Link href="/collectie" className="neo-button neo-button-ghost">Open mijn collectie <ArrowRight size={17} /></Link></section>
      <h2 className="vg-title">Gidsen voor je spelavond</h2>
      <div className="vg-cards">{landingPageCards.map(card => <Link className="vg-guide" key={card.path} href={card.path}>{card.title}<ArrowRight size={18} /></Link>)}</div>
      {userId && <section className="mt-10"><FeedbackRequestForm isAdmin={isAdmin} />{isAdmin && <Link className="underline" href="/admin/feedback">Feedback beheren</Link>}</section>}
    </div>
  </main>;
}
