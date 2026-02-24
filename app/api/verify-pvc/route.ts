import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const number = body?.number || body?.vin || "";
    if (!number) return NextResponse.json({ error: 'number is required' }, { status: 400 });

    const PREMBLY_URL = 'https://api.prembly.com/verification/voters_card';
    const PREMBLY_APP_ID = process.env.PREMBLY_APP_ID;
    const PREMBLY_X_API_KEY = process.env.PREMBLY_X_API_KEY;

    if (!PREMBLY_APP_ID || !PREMBLY_X_API_KEY) {
      return NextResponse.json({ error: 'Prembly keys not configured on server' }, { status: 500 });
    }

    const resp = await fetch(PREMBLY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'app-id': PREMBLY_APP_ID,
        'x-api-key': PREMBLY_X_API_KEY,
      },
      body: JSON.stringify({ number }),
    });

    const data = await resp.json();
    return NextResponse.json(data, { status: resp.status });
  } catch (err) {
    console.error('verify-pvc proxy error:', err);
    return NextResponse.json({ error: 'internal server error' }, { status: 500 });
  }
}
