import { redirect } from 'next/navigation';
import { siteConfig } from '@/lib/seo';
import Link from 'next/link';
import { SignIn } from '@clerk/nextjs';
import { ArrowLeft } from 'lucide-react';
import { createMetadata } from '@/lib/seo';

export const metadata = createMetadata({
  title: 'Inloggen',
  description: 'Log in op My Games om je spelavonden en collectie te beheren.',
  index: false
});

export default function SignInPage({ params, searchParams }: { params: { 'sign-in'?: string[] }; searchParams: { redirect_url?: string } }) {
  const central = process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL;
  let target = siteConfig.url + '/spelavonden';
  if (searchParams.redirect_url) {
    try {
      const requested = new URL(searchParams.redirect_url, siteConfig.url);
      const paths = ['/spelavonden', '/collectie', '/games', '/bgg', '/spelavond', '/spelkeuze', '/planning', '/admin/feedback'];
      if (requested.origin === siteConfig.url && paths.includes(requested.pathname)) {
        const safe = new URL(requested.pathname, siteConfig.url);
        const edit = requested.searchParams.get('bewerk');
        if (edit && /^c[a-z0-9]{24}$/.test(edit)) safe.searchParams.set('bewerk', edit);
        else if (requested.searchParams.get('nieuw') === '1') safe.searchParams.set('nieuw', '1');
        target = safe.href;
      }
    } catch { /* Gebruik het overzicht voor een onleesbaar doel. */ }
  }
  if (!params['sign-in']?.length && central?.startsWith('https://')) {
    const url = new URL(central);
    url.searchParams.set('redirect_url', target);
    redirect(url.href);
  }
  return (
    <main className="app-shell">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl min-w-0 items-center px-4 py-8">
        <div className="w-full min-w-0">
          <section className="page-card page-card-sky w-full min-w-0 overflow-hidden p-4 md:p-6">
            <Link
              href="/"
              className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
            >
              <ArrowLeft size={16} className="shrink-0" />
              Terug naar start
            </Link>

            <div className="mt-5 flex flex-col items-center justify-center gap-4 text-center sm:flex-row sm:text-left">
              <h1 className="font-poster text-4xl">Aanmelden bij My Games</h1>
            </div>

            <div className="mt-5 w-full min-w-0 overflow-hidden rounded-[1.6rem] border-2 border-slate-950 bg-white/85 p-3 md:p-4">
              <SignIn
                path="/sign-in"
                routing="path"
                withSignUp
                forceRedirectUrl={target}
                signUpForceRedirectUrl={target}
                appearance={{
                  elements: {
                    rootBox: 'mx-auto flex !w-full !max-w-full !min-w-0 justify-center',
                    cardBox: '!w-full !max-w-full !min-w-0',
                    card: '!w-full !max-w-full !min-w-0 bg-transparent shadow-none',
                    main: '!w-full !max-w-full !min-w-0',
                    footer: '!w-full !max-w-full !min-w-0',
                    form: '!w-full !max-w-full !min-w-0',
                    formContainer: '!w-full !max-w-full !min-w-0',
                    formFieldRow: '!w-full !max-w-full !min-w-0',
                    formField: '!w-full !max-w-full !min-w-0',
                    formFieldInput: '!w-full !max-w-full !min-w-0',
                    headerTitle: 'break-words',
                    headerSubtitle: 'break-words',
                    socialButtonsRoot: '!w-full !max-w-full !min-w-0',
                    socialButtons: '!w-full !max-w-full !min-w-0',
                    socialButtonsBlockButton: '!w-full !max-w-full h-auto whitespace-normal break-words py-3',
                    socialButtonsBlockButtonText: 'whitespace-normal break-words text-center',
                    formButtonPrimary: '!w-full !max-w-full h-auto whitespace-normal break-words py-3',
                    formFieldLabel: 'break-words',
                    footerActionText: 'break-words',
                    footerActionLink: 'break-words',
                    identityPreviewText: 'break-words',
                    formResendCodeLink: 'break-words',
                    otpCodeFieldInputs: '!w-full !max-w-full !min-w-0',
                    otpCodeFieldInput: 'min-w-0'
                  }
                }}
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
