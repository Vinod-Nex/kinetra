export const prerender = false;

import type { APIRoute } from 'astro';
import { generateReplaySamples, generateMatchEvents, generateAIAdvice, type ReplaySample, type MatchEvent, type AIAdvice } from '@lib/dashboard-data';

export const GET: APIRoute = async ({ params, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  const sessionId = params.id;
  if (!sessionId) {
    return new Response(JSON.stringify({ error: 'Session ID required' }), { status: 400 });
  }

  const samples = generateReplaySamples(sessionId);
  const events = generateMatchEvents(sessionId);
  const advice = generateAIAdvice(sessionId);

  return new Response(JSON.stringify({ sessionId, samples, events, advice }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};