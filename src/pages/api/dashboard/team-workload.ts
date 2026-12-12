export const prerender = false;

import type { APIRoute } from 'astro';
import { generateSquad } from '../../../data/metrics';

export const GET: APIRoute = async ({ locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Coach' && user.role !== 'Club admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const squad = generateSquad(18);
  const weeks = 8;

  const data = squad.slice(0, 12).map(p => ({
    name: p.name,
    loads: Array.from({ length: weeks }, (_, i) => {
      const base = p.loadIndex;
      const variation = Math.sin(i * 0.8) * 15 + (Math.random() - 0.5) * 10;
      return Math.max(0, Math.min(100, Math.round(base + variation)));
    }),
  }));

  return new Response(JSON.stringify({ weeks: Array.from({ length: weeks }, (_, i) => `W${String(i + 1).padStart(2, '0')}`), players: data }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};