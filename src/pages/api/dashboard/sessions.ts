export const prerender = false;

import type { APIRoute } from 'astro';
import { generateDemoSessions, generateReplaySamples, generateMatchEvents, generateAIAdvice, type Session } from '../../../data/metrics';

export const GET: APIRoute = async ({ url, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Athlete') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const sport = url.searchParams.get('sport');
  const from = url.searchParams.get('from');
  const to = url.searchParams.get('to');
  const limit = parseInt(url.searchParams.get('limit') || '20', 10);

  let sessions = generateDemoSessions(20);

  if (sport) {
    sessions = sessions.filter(s => s.sport === sport);
  }
  if (from) {
    sessions = sessions.filter(s => s.date >= from);
  }
  if (to) {
    sessions = sessions.filter(s => s.date <= to);
  }

  sessions = sessions.slice(0, limit);

  return new Response(JSON.stringify({ sessions }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};