import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher([
  '/',
  '/overview(.*)',
  '/manifold(.*)',
  '/updates(.*)',
  '/onepager(.*)',
  '/one-pager(.*)',
  '/reports(.*)',
  '/Marigold-OnePager.pdf',
  '/Marigold-Mississippi-Playbook-Analysis.pdf',
  '/marigold-overview.pdf',
  '/(.*)\\.pdf',
  '/explore(.*)',
  '/explore-groups(.*)',
  '/dashboard(.*)',
  '/county(.*)',
  '/how-it-works(.*)',
  '/watches(.*)',
  '/datasets(.*)',
  '/for-election-officials(.*)',
  '/data-prep(.*)',
  '/data-stories(.*)',
  '/playbooks(.*)',
  '/audit(.*)',
  '/onboarding(.*)',
  '/feed(.*)',
  '/chat(.*)',
  '/insights(.*)',
  '/advanced-stats(.*)',
  '/macro(.*)',
  '/election-integrity-presidential-address(.*)',
  '/learning-center(.*)',
  '/investors(.*)',
  '/partners(.*)',
  '/partnership(.*)',
  '/developers(.*)',
  '/api-explorer(.*)',
  '/contact(.*)',
  '/privacy(.*)',
  '/terms(.*)',
  '/cookies(.*)',
  '/accessibility(.*)',
  '/print(.*)',
  '/whitepaper(.*)',
  '/anniversary(.*)',
  '/perspectives(.*)',
  '/sandbox(.*)',
  '/store(.*)',
  '/registry(.*)',
  '/compliance(.*)',
  '/deploy(.*)',
  '/roadmap(.*)',
  '/setup-guide(.*)',
  '/stats-guide(.*)',
  '/solutions(.*)',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/mock-login(.*)',
  '/mock-search(.*)',
  '/published(.*)',
  '/datasets(.*)',
  '/pipes-corpus(.*)',
  '/openapi.yaml',
  '/api/(.*)',
]);

export default clerkMiddleware(
  async (auth, request) => {
    if (!isPublicRoute(request)) {
      await auth.protect();
    }
  },
  {
    contentSecurityPolicy: {
      strict: true,
      directives: {
        'script-src': ["'wasm-unsafe-eval'"],
        'style-src': ["'self'", "'unsafe-inline'"],
        'img-src': [
          "'self'",
          'blob:',
          'data:',
          'https://img.clerk.com',
          'https://images.unsplash.com',
          'https://i.ytimg.com',
        ],
        'media-src': ["'self'", 'blob:', 'data:'],
        'font-src': ["'self'"],
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'frame-ancestors': ["'none'"],
        'connect-src': [
          "'self'",
          'https://*.googleapis.com',
          'https://*.firebaseio.com',
          'wss://*.firebaseio.com',
        ],
        'worker-src': ["'self'", 'blob:'],
        'frame-src': ["'self'", 'https://www.youtube.com', 'https://youtube.com'],
      },
    },
  }
);

export const config = {
  matcher: [
    // Skip Next.js internals and static files (including .pdf, datasets, pipes-corpus)
    '/((?!_next|datasets|pipes-corpus|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|pdf|mp4|yaml)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
    '/__clerk/:path*',
  ],
};
