import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login'];

// Hardcoded allowed origins
const ALLOWED_ORIGINS = new Set([
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:3003',
  process.env.NEXT_PUBLIC_APP_URL,
].filter(Boolean));

function safeRedirect(path: '/login' | '/dashboard', request: NextRequest): NextResponse {
  const origin = request.nextUrl.origin;
  if (!ALLOWED_ORIGINS.has(origin)) {
    return NextResponse.redirect(new URL(path, 'http://localhost:3000'));
  }
  return NextResponse.redirect(new URL(path, origin));
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some(p => pathname.startsWith(p));

  const cookies = request.cookies.getAll();
  // Check for any Supabase auth token (more permissive)
  const hasSession = cookies.some(
    c => (c.name.startsWith('sb-') && c.name.includes('-auth-token')) || 
         c.name === 'sb-force-session'
  );

  // If we're on a public path (like /login) and we HAVE a session, go to dashboard
  if (hasSession && isPublic) {
    return safeRedirect('/dashboard', request);
  }

  // If we're on a private path and DON'T have a session, go to login
  // But we'll allow /dashboard for a moment to let client-side JS handle it if cookies are delayed
  if (!hasSession && !isPublic && pathname !== '/dashboard') {
    return safeRedirect('/login', request);
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
