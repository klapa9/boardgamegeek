import { AccountPage } from '@/components/AccountPage';
import { createMetadata } from '@/lib/seo';

export const metadata = createMetadata({
  title: 'Registreren',
  description: 'Maak een account aan om je spelavonden en collectie te beheren.',
  index: false
});

export default function Page({ params, searchParams }: {
  params: { signup?: string[] };
  searchParams: { redirect_url?: string | string[] };
}) {
  return <AccountPage path="/signup" isEntry={!params.signup?.length} returnTo={searchParams.redirect_url} />;
}
