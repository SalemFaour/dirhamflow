// Vercel Serverless Function: /api/chat
// Receives POST { message, context } and forwards to Gemini 2.5 Flash-Lite API
// Expects environment variable GEMINI_API_KEY to be set in Vercel project settings or .env file
// Uses global fetch provided by the runtime (Node 18+ / Vercel)

module.exports = async (req, res) => {
  // Add CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // Handle OPTIONS requests (CORS preflight)
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    console.error('Invalid method:', req.method);
    res.status(405).json({ error: 'Method not allowed. Only POST requests are supported.' });
    return;
  }

  const { message, context } = req.body || {};
  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'Missing "message" in request body' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'Gemini API key not configured on server' });
    return;
  }

  try {
    const systemPrompt = context && context.length > 0 ? context : 'You are InvoiceX AI assistant that helps analyze invoice-backed investment pools.';

    // Gemini API format - combine system prompt with user message
    const combinedPrompt = `${systemPrompt}\n\nUser: ${message}`;

    const payload = {
      contents: [{
        parts: [{
          text: combinedPrompt
        }]
      }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 800,
        topP: 0.8,
        topK: 10
      }
    };

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const text = await response.text();
      res.status(response.status).json({ error: 'Gemini API error', details: text });
      return;
    }

    const data = await response.json();

    // Extract response from Gemini format
    const assistant = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]
      ? data.candidates[0].content.parts[0].text
      : '';

    res.status(200).json({ reply: assistant });
  } catch (err) {
    console.error('Error calling Gemini:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
