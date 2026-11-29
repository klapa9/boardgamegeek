import { AccountPage, signInMetadata } from '@/components/AccountPage';

export const metadata = signInMetadata;

export default function Page({ params, searchParams }: {
  params: { signin?: string[] };
  searchParams: { redirect_url?: string | string[] };
}) {
  return <AccountPage path="/signin" isEntry={!params.signin?.length} returnTo={searchParams.redirect_url} />;
}
