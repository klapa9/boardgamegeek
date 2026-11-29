import { AccountPage, signInMetadata } from '@/components/AccountPage';

export const metadata = signInMetadata;

export default function Page({ params, searchParams }: {
  params: { flow?: string[] };
  searchParams: { redirect_url?: string | string[] };
}) {
  return <AccountPage path="/sign-in" isEntry={!params.flow?.length} returnTo={searchParams.redirect_url} />;
}
