// Two jobs:
// 1. Password-protects everything archived under /archive with HTTP Basic Auth.
//    Any username works; the password is checked below.
// 2. Link previews: Dec 1 to Jan 6, /og-image.jpg serves the holiday card (og-image-holiday.jpg).
//    (The .png pair is the older, larger version, kept for links shared before 2026-12-10.)
//    Link-preview crawlers don't run page scripts, so this swap has to happen on the server.
export const config = {
  matcher: ['/archive', '/archive.html', '/archive/:path*', '/og-image.png', '/og-image.jpg'],
};

const PASSWORD = 'sam';

function holidaySeason(now) {
  const m = now.getUTCMonth(), d = now.getUTCDate();
  return m === 11 || (m === 0 && d <= 6);
}

export default function middleware(request) {
  const url = new URL(request.url);

  if (url.pathname === '/og-image.png' || url.pathname === '/og-image.jpg') {
    if (holidaySeason(new Date())) {
      const holiday = url.pathname.replace('og-image', 'og-image-holiday');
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
