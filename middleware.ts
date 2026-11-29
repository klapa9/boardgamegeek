import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const collectionOrigin = new URL(process.env.NEXT_PUBLIC_COLLECTION_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://collection.vermeulengames.com').origin;
const homeOrigin = new URL(process.env.NEXT_PUBLIC_WEBSITE_URL || 'https://vermeulengames.com').origin;
const configuredSignInUrl = process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL;
const signInUrl = configuredSignInUrl && configuredSignInUrl !== '/sign-in' ? configuredSignInUrl : '/signin';
const isProtected = createRouteMatcher(['/admin(.*)', '/bgg(.*)', '/collectie(.*)', '/games(.*)', '/planning(.*)', '/spelavond', '/spelavond/(.*)', '/spelavonden(.*)', '/spelkeuze(.*)']);

export default clerkMiddleware(async (auth, request) => {
  const path = request.nextUrl.pathname;
  if (path.startsWith('/api/') &&
      !['GET', 'HEAD', 'OPTIONS'].includes(request.method) && request.headers.get('origin') !== collectionOrigin) {
    return NextResponse.json({ error: 'Ongeldige herkomst.' }, { status: 403 });
  }
  if (isProtected(request)) {
    const { userId } = await auth();
    if (!userId) {
      const login = new URL(signInUrl, collectionOrigin);
      login.searchParams.set('redirect_url', collectionOrigin + path + request.nextUrl.search);
      return NextResponse.redirect(login);
    }
  }
}, { signInUrl, authorizedParties: [collectionOrigin, homeOrigin] });

export const config = {
  matcher: ['/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)', '/(api|trpc)(.*)']
};
