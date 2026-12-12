export const prerender = false;

import type { APIRoute } from 'astro';
import { generateScoutShortlist } from '../../../../data/metrics';

export const GET: APIRoute = async ({ params, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Scout') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const playerId = params.id;
  if (!playerId) {
    return new Response(JSON.stringify({ error: 'Player ID required' }), { status: 400 });
  }

  const shortlist = generateScoutShortlist(20);
  const player = shortlist.find(p => p.id === playerId);

  if (!player) {
    return new Response(JSON.stringify({ error: 'Player not found' }), { status: 404 });
  }

  if (!player.sharingProfile) {
    return new Response(JSON.stringify({ error: 'Player profile not shared' }), { status: 403 });
  }

  return new Response(JSON.stringify({ player }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};