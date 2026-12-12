export const prerender = false;

import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Scout') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const body = await request.json();
  const { playerId, message } = body;

  if (!playerId) {
    return new Response(JSON.stringify({ error: 'Player ID required' }), { status: 400 });
  }

  const contactRequest = {
    id: `contact-${Date.now()}`,
    scoutId: user.id,
    scoutName: user.fullName,
    playerId,
    message: message || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  return new Response(JSON.stringify({ contactRequest, message: 'Contact request sent. The athlete and their coach will review it.' }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
};