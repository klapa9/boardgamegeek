import { redirect } from 'next/navigation';
import { sessionAccess } from '@/lib/session-access';
import { notFound } from 'next/navigation';
import { privatePageMetadata } from '@/lib/seo';
import { sessionPath } from '@/lib/session-link';

export const metadata = privatePageMetadata;
export const dynamic = 'force-dynamic';

export default async function AddSessionGamesPage({ params }: { params: { id: string } }) {
  const access = await sessionAccess(params.id);
  if (!access) notFound();
  const { session } = access;


  redirect(sessionPath(params.id, session?.title));
}
