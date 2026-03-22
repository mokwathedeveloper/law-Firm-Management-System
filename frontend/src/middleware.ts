import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login'];

// Hardcoded allowed origins — never derived from user input or unvalidated env
const ALLOWED_ORIGINS = new Set([
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:3003',
  process.env.NEXT_PUBLIC_APP_URL,
].filter(Boolean));

function safeRedirect(path: '/login' | '/dashboard', request: NextRequest): NextResponse {
  // Always build redirect from the incoming request's own verified origin
  const origin = request.nextUrl.origin;
  if (!ALLOWED_ORIGINS.has(origin)) {
    // Origin not in allowlist — fall back to relative redirect (safe)
    return NextResponse.redirect(new URL(path, 'http://localhost:3000'));
  }
  return NextResponse.redirect(new URL(path, origin));
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some(p => pathname.startsWith(p));

  const cookies = request.cookies.getAll();
  const hasSession = cookies.some(
    c => c.name.startsWith('sb-') && c.name.endsWith('-auth-token')
  );

  if (!hasSession && !isPublic) return safeRedirect('/login', request);
  if (hasSession && isPublic) return safeRedirect('/dashboard', request);

  return NextResponse.next({ request });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
