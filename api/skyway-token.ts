import type { VercelRequest, VercelResponse } from '@vercel/node';

const SKYWAY_SECRET = process.env.SKYWAY_SECRET!;
const SKYWAY_APP_ID = process.env.SKYWAY_APP_ID!;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const now = Math.floor(Date.now() / 1000);
    const exp = now + 60 * 60; // 1時間有効

    const payload = {
      exp,
      scope: {
        app: {
          id: SKYWAY_APP_ID,
          turn: true,
          actions: ['read'],
          channels: [
            {
              id: '*',
              name: '*',
              actions: ['write', 'read'],
              members: [{ id: '*', name: '*', actions: ['write', 'read'] }],
              sfuBots: [{ id: '*', actions: ['write', 'read'] }]
            }
          ]
        }
      }
    };

    const resp = await fetch('https://api.skyway.ntt.com/auth/v1/tokens', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SKYWAY_SECRET}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!resp.ok) {
      const text = await resp.text();
      return res.status(resp.status).send(text);
    }

    const token = await resp.json();

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    return res.status(200).json(token);
  } catch (e: any) {
    return res.status(500).send(e?.message ?? 'internal error');
  }
}
