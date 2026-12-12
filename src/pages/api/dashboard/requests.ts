export const prerender = false;

import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Coach' && user.role !== 'Club admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const incoming = [
    { id: 'req-1', playerId: 'player-001', playerName: 'Taylor Carter', requestedAccess: 'View replays & metrics', requestedAt: '2026-12-08T14:30:00Z', status: 'pending' },
    { id: 'req-2', playerId: 'player-002', playerName: 'Morgan Ellis', requestedAccess: 'View sessions only', requestedAt: '2026-12-07T09:15:00Z', status: 'pending' },
  ];

  const outgoing = [
    { id: 'req-3', playerId: 'player-003', playerName: 'Casey Foster', requestedAccess: 'View replays', sentAt: '2026-12-06T11:00:00Z', status: 'pending' },
  ];

  return new Response(JSON.stringify({ incoming, outgoing }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Coach' && user.role !== 'Club admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const body = await request.json();
  const { playerId, requestedAccess } = body;

  const newRequest = {
    id: `req-${Date.now()}`,
    playerId,
    requestedAccess,
    sentAt: new Date().toISOString(),
    status: 'pending',
  };

  return new Response(JSON.stringify({ request: newRequest }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
};