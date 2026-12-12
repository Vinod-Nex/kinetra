export const prerender = false;

import type { APIRoute } from 'astro';
import { generateAuditLog, type AuditLogEntry } from '../../../data/metrics';

export const GET: APIRoute = async ({ url, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Athlete') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const limit = parseInt(url.searchParams.get('limit') || '50', 10);
  const log = generateAuditLog().slice(0, limit);

  return new Response(JSON.stringify({ auditLog: log }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};