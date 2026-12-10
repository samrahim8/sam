// Two jobs:
// 1. Password-protects everything archived under /archive with HTTP Basic Auth.
//    Any username works; the password is checked below.
// 2. Seasonal art: Dec 1 to Jan 6, /og-image.jpg serves the holiday card (og-image-holiday.jpg)
//    and the favicons serve their candy-cane versions (favicon-holiday.ico and so on).
//    (The .png pair is the older, larger version, kept for links shared before 2026-12-10.)
//    Link-preview crawlers don't run page scripts, so this swap has to happen on the server.
export const config = {
  matcher: ['/archive', '/archive.html', '/archive/:path*', '/og-image.png', '/og-image.jpg',
    '/favicon.ico', '/favicon-32.png', '/favicon-192.png', '/apple-touch-icon.png'],
};

const PASSWORD = 'sam';

function holidaySeason(now) {
  const m = now.getUTCMonth(), d = now.getUTCDate();
  return m === 11 || (m === 0 && d <= 6);
}

export default function middleware(request) {
  const url = new URL(request.url);

  const seasonal = {
    '/og-image.png': '/og-image-holiday.png',
    '/og-image.jpg': '/og-image-holiday.jpg',
    '/favicon.ico': '/favicon-holiday.ico',
    '/favicon-32.png': '/favicon-holiday-32.png',
    '/favicon-192.png': '/favicon-holiday-192.png',
    '/apple-touch-icon.png': '/apple-touch-icon-holiday.png',
  };
  if (seasonal[url.pathname]) {
    if (holidaySeason(new Date())) {
      const holiday = seasonal[url.pathname];
      return new Response(null, { headers: { 'x-middleware-rewrite': new URL(holiday, url).toString() } });
    }
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }

  const header = request.headers.get('authorization') || '';
  if (header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      const password = decoded.slice(decoded.indexOf(':') + 1);
      if (password === PASSWORD) {
        return new Response(null, { headers: { 'x-middleware-next': '1' } });
      }
    } catch (e) {
      // Malformed header falls through to the challenge
    }
  }
  return new Response('Password required.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Sam Rahim archive", charset="UTF-8"' },
  });
}
