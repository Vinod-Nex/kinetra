export const prerender = false;

import type { APIRoute } from 'astro';
import { generateSharingGrants, type SharingGrant } from '../../../data/metrics';

export const GET: APIRoute = async ({ locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Athlete') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const grants = generateSharingGrants();

  return new Response(JSON.stringify({ grants }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Athlete') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const body = await request.json();
  const { granteeType, granteeId, granteeName, granteeRole, permissions } = body;

  if (!granteeType || !granteeId || !granteeName || !granteeRole || !permissions) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
  }

  const newGrant: SharingGrant = {
    id: `grant-${Date.now()}`,
    granteeType,
    granteeId,
    granteeName,
    granteeRole,
    permissions,
    grantedAt: new Date().toISOString(),
    revokedAt: null,
  };

  return new Response(JSON.stringify({ grant: newGrant }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const DELETE: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Athlete') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const body = await request.json();
  const { grantId } = body;

  if (!grantId) {
    return new Response(JSON.stringify({ error: 'Grant ID required' }), { status: 400 });
  }

  return new Response(JSON.stringify({ message: 'Access revoked' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};