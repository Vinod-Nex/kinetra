export const prerender = false;

import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ locals }) => {
  if (!locals.user) {
    return new Response(JSON.stringify({ error: 'Authentication required.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const exportPayload = {
    exportedAt: new Date().toISOString(),
    dataController: 'KINETRA. (Student Start-up Project)',
    complianceFramework: 'GDPR Personal Data Wallet Export',
    notice:
      'Workload and injury-risk insights are informational only, not medical records or medical advice.',
    account: {
      id: locals.user.id,
      email: locals.user.email,
      fullName: locals.user.fullName,
      role: locals.user.role,
      mainSport: locals.user.mainSport,
      country: locals.user.country,
      dateOfBirth: locals.user.dateOfBirth,
      ageGroup: locals.user.ageGroup,
      parentEmail: locals.user.parentEmail,
      guardianConfirmed: locals.user.guardianConfirmed,
      limitedAccount: locals.user.limitedAccount,
    },
    dataWalletConsents: locals.user.consents,
    notifications: locals.user.notifications,
    registeredKits: locals.user.kits,
    orders: locals.user.orders,
  };

  return new Response(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="kinetra-data-wallet-export.json"',
      'Cache-Control': 'private, no-store',
    },
  });
};
