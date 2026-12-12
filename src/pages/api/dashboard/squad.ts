export const prerender = false;

import type { APIRoute } from 'astro';
import { generateSquad, type SquadPlayer } from '../../../data/metrics';

export const GET: APIRoute = async ({ url, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Coach' && user.role !== 'Club admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const sport = url.searchParams.get('sport');
  const loadStatus = url.searchParams.get('loadStatus');
  const sharing = url.searchParams.get('sharing');

  let squad = generateSquad(25);

  if (sport) {
    // In real implementation, filter by sport
  }
  if (loadStatus) {
    squad = squad.filter(p => p.loadStatus === loadStatus);
  }
  if (sharing === 'true') {
    squad = squad.filter(p => p.sharingWithCoach);
  }

  return new Response(JSON.stringify({ squad }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};