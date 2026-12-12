export const prerender = false;

import type { APIRoute } from 'astro';
import { generateReplaySamples, formatClock, type ReplaySample } from '@lib/dashboard-data';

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

  const headers = ['timestamp', 'speed_kmh', 'heart_rate_bpm', 'distance_km', 'impact_g', 'load_index'];
  const rows = samples.map(s => [
    formatClock(s.t),
    s.speed.toString(),
    s.hr.toString(),
    s.distance.toString(),
    s.impact.toString(),
    s.load.toString(),
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="KINETRA-session-${sessionId}-${new Date().toISOString().split('T')[0]}.csv"`,
    },
  });
};