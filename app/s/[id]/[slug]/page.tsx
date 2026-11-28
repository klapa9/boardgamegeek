import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import SessionApp from '@/components/SessionApp';
import { sessionAccess } from '@/lib/session-access';
import { notFound } from 'next/navigation';
import { createMetadata } from '@/lib/seo';
import { sessionPath } from '@/lib/session-link';

export const metadata = createMetadata({
  title: 'Spelavond uitnodiging',
  description: 'Vul je beschikbaarheid in en stem op spellen voor een gedeelde spelavond.',
  index: false
});

export const dynamic = 'force-dynamic';

export default async function SessionSlugPage({ params }: { params: { id: string; slug: string } }) {
  const access = await sessionAccess(params.id);
  if (!access) notFound();
  const { session } = access;

  const currentPath = `/s/${params.id}/${params.slug}`;
  const canonicalPath = sessionPath(params.id, session?.title);

  if (canonicalPath !== currentPath) {
    redirect(canonicalPath);
  }

  return (
    <Suspense fallback={<main className="app-shell"><div className="mx-auto max-w-4xl px-4 py-8"><div className="page-card p-5">Laden...</div></div></main>}>
      <SessionApp sessionId={params.id} />
    </Suspense>
  );
}
