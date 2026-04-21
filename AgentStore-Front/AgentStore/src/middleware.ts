import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const { pathname } = request.nextUrl;

  // Security Headers
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // Keep AgentStore CSP for non-bootcamp pages only.
  // Bootcamp mirrors original e-learning behavior where this strict CSP is absent.
  if (!(pathname === '/bootcamp' || pathname.startsWith('/bootcamp/'))) {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.youtube.com https://www.youtube-nocookie.com https://s.ytimg.com",
      "script-src-elem 'self' 'unsafe-inline' https://www.youtube.com https://www.youtube-nocookie.com https://s.ytimg.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https:",
      "connect-src 'self' https://talentperformer.com https://www.talentperformer.com http://localhost:4000 http://localhost:3001 https://www.youtube.com https://www.youtube-nocookie.com https://*.googlevideo.com https://*.ytimg.com https://youtubei.googleapis.com https://*.r2.cloudflarestorage.com",
      "media-src 'self' https: blob:",
      "frame-src 'self' blob: https://www.linkedin.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://*.r2.cloudflarestorage.com https:",
      "child-src 'self' blob: https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://*.r2.cloudflarestorage.com https:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');
    response.headers.set('Content-Security-Policy', csp);
  }

  // HSTS - Force HTTPS for 1 year
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains; preload'
  );

  return response;
}

// Apply to all routes
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
