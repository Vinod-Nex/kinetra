export const prerender = false;

import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ locals }) => {
  return new Response(
    JSON.stringify({
      authMode: locals.authMode,
      user: locals.user,
      csrfToken: locals.csrfToken,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'private, no-store, no-cache, must-revalidate',
      },
    },
  );
};
