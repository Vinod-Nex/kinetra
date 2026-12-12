export const prerender = false;

import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Coach' && user.role !== 'Club admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const body = await request.json();
  const { sessionId, startTime, endTime, comment, recipientId } = body;

  if (!sessionId || startTime === undefined || endTime === undefined || !recipientId) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
  }

  const clip = {
    id: `clip-${Date.now()}`,
    sessionId,
    startTime,
    endTime,
    comment,
    recipientId,
    createdBy: user.id,
    createdAt: new Date().toISOString(),
  };

  return new Response(JSON.stringify({ clip, message: 'Clip created and sent to player' }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
};