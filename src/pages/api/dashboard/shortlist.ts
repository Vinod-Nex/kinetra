export const prerender = false;

import type { APIRoute } from 'astro';
import { generateScoutShortlist, type ScoutPlayer } from '../../../data/metrics';

export const GET: APIRoute = async ({ url, locals }) => {
  const user = locals.user;
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  if (user.role !== 'Scout') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 });
  }

  const sports = url.searchParams.getAll('sport');
  const positions = url.searchParams.getAll('position');
  const ageBands = url.searchParams.getAll('ageBand');
  const countries = url.searchParams.getAll('country');

  let shortlist = generateScoutShortlist(20);

  if (sports.length) {
    shortlist = shortlist.filter(p => sports.includes(p.sport));
  }
  if (positions.length) {
    shortlist = shortlist.filter(p => positions.includes(p.position));
  }
  if (ageBands.length) {
    shortlist = shortlist.filter(p => {
      const band = p.age <= 18 ? '16-18' : p.age <= 22 ? '19-22' : p.age <= 26 ? '23-26' : '27+';
      return ageBands.includes(band);
    });
  }
  if (countries.length) {
    shortlist = shortlist.filter(p => countries.includes(p.country));
  }

  return new Response(JSON.stringify({ shortlist }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};