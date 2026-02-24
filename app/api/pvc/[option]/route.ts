import { NextResponse } from 'next/server';

// Simple passthrough/mocked handler for PVC operations.  
// The client-side `apiVerifyPVC` helper will hit `/api/pvc/{option}` when
// there is no external API_BASE_URL configured, allowing local development
// without needing a live backend.  
// In a real deployment you would replace this with proxy logic or
// forward the request to your PVC service.

export async function GET(
  req: Request,
  { params }: { params: Promise<{ option: string }> }
) {
  try {
    const { option } = await params;

    // If the client asked for the "register" operation we return a
    // detailed informational payload that matches the JSON the user
    // described.  Otherwise fall back to the simple mock response used
    // previously.
    if (option === 'register') {
      const infoText = `
📝 *How to Register for PVC*
━━━━━━━━━━━━━━━━━━━━━━

*Requirements:*
• Must be 18 years or older
• Nigerian citizen
• Valid ID (NIN, Passport, etc.)

*Steps:*
1️⃣ Visit nearest INEC office
2️⃣ Complete biometric capture
3️⃣ Wait for PVC collection

🌐 *Pre-register online:*
cvr.inecnigeria.org

━━━━━━━━━━━━━━━━━━━━━━
`;
      return NextResponse.json({ success: true, option, info: infoText });
    }

    const mockResponse = {
      status: 'VALID',
      pu_name: 'Lagos Mainland - Ward 04 - Unit 012',
      geo: '6.5244, 3.3792',
      option,
    };

    return NextResponse.json(mockResponse);
  } catch (err) {
    console.error('api/pvc/[option] GET error:', err);
    return NextResponse.json({ error: 'internal server error' }, { status: 500 });
  }
}