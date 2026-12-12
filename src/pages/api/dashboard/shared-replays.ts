export const prerender = false;

import type { APIRoute } from 'astro';
import { generateDemoSessions } from '../../../data/metrics';

export const GET: APIRoute = async ({ locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Coach' && user.role !== 'Club admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const sessions = generateDemoSessions(10).map(s => ({
    ...s,
    playerName: 'Alex Anderson',
  }));

  return new Response(JSON.stringify({ sessions }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};