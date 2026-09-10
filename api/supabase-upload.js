// Vercel Serverless Function: /api/supabase-upload
// Receives an authenticated PDF from the fundraising dashboard and writes it to
// Supabase Storage. Credentials remain in server environment variables.

const MAX_PDF_BYTES = 3 * 1024 * 1024;

function safeFileName(fileName) {
  const cleaned = String(fileName || 'invoice.pdf')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase();
  return cleaned.endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

function encodeStoragePath(path) {
  return path.split('/').map(encodeURIComponent).join('/');
}

async function verifyFirebaseToken(idToken) {
  const firebaseApiKey = process.env.FIREBASE_WEB_API_KEY;
  if (!firebaseApiKey) throw new Error('Firebase server configuration is missing');

  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken })
  });
  if (!response.ok) throw new Error('Your sign-in session is invalid or has expired');

  const result = await response.json();
  const uid = result.users && result.users[0] && result.users[0].localId;
  if (!uid) throw new Error('Could not verify the signed-in user');
  return uid;
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const authorization = req.headers.authorization || '';
    const idToken = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
    if (!idToken) return res.status(401).json({ error: 'Sign in is required to upload an invoice' });
    if (body.contentType !== 'application/pdf' || !body.fileData) {
      return res.status(400).json({ error: 'A PDF file is required' });
    }

    const userId = await verifyFirebaseToken(idToken);
    const fileBuffer = Buffer.from(body.fileData, 'base64');
    if (!fileBuffer.length || fileBuffer.length > MAX_PDF_BYTES) {
      return res.status(400).json({ error: 'PDF must be between 1 byte and 3 MB' });
    }
    if (fileBuffer.subarray(0, 4).toString('utf8') !== '%PDF') {
      return res.status(400).json({ error: 'The selected file is not a valid PDF' });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) return res.status(500).json({ error: 'Supabase server configuration is missing' });

    const filePath = `${userId}/${Date.now()}-${safeFileName(body.fileName)}`;
    const response = await fetch(`${supabaseUrl}/storage/v1/object/invoices/${encodeStoragePath(filePath)}`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/pdf',
        'x-upsert': 'false'
      },
      body: fileBuffer
    });
    if (!response.ok) {
      console.error('Supabase upload failed:', response.status, await response.text());
      return res.status(502).json({ error: 'Could not store the invoice PDF' });
    }

    return res.status(201).json({
      filePath,
      publicUrl: `${supabaseUrl}/storage/v1/object/public/invoices/${encodeStoragePath(filePath)}`
    });
  } catch (error) {
    console.error('Invoice upload API error:', error);
    return res.status(500).json({ error: error.message || 'Invoice upload failed' });
  }
};
