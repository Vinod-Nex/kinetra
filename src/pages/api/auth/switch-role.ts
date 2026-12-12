export const prerender = false;

import type { APIRoute } from 'astro';
import { verifyCsrfSubmission } from '../../../lib/authSecurity';
import { type UserRole } from '../../../lib/authTypes';
import { updateDemoProfile } from '../../../lib/demoAuthStore';

export const POST: APIRoute = async ({ request, cookies, locals }) => {
  if (!locals.user || locals.authMode !== 'demo') {
    return new Response(JSON.stringify({ error: 'Demo session required' }), { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    role?: UserRole;
    csrfToken?: string;
  };
  if (body.csrfToken && !verifyCsrfSubmission(request, cookies, body.csrfToken)) {
    return new Response(JSON.stringify({ error: 'Security verification failed' }), { status: 403 });
  }
  const { role } = body;

  const validRoles: UserRole[] = ['Athlete', 'Coach', 'Club admin', 'Scout'];
  if (!role || !validRoles.includes(role)) {
    return new Response(JSON.stringify({ error: 'Invalid role' }), { status: 400 });
  }

  try {
    const updatedUser = await updateDemoProfile(cookies, request, { role });
    if (!updatedUser) {
      return new Response(JSON.stringify({ error: 'No active demo session' }), { status: 400 });
    }

    return new Response(JSON.stringify({ user: updatedUser }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to switch role' }), { status: 500 });
  }
};