// Vercel Serverless Function: /api/analysis
// Receives POST { analysisData } and forwards a crafted prompt to Gemini 2.5 Flash-Lite, returning parsed JSON analysis
// Uses global fetch provided by the runtime (Node 18+ / Vercel)

function buildPrompt(analysisData) {
  return `Return ONLY valid JSON using exactly this structure:
{
  "summary":"one concise evidence-based summary",
  "riskFactors":["up to 3 facts drawn only from supplied data"],
  "strengths":["up to 3 facts drawn only from supplied data"],
  "considerations":["up to 3 neutral questions or considerations"],
  "dataLimitations":["missing data that prevents a conclusion"]
}

You are an invoice-financing analysis assistant. Do not provide buy/sell recommendations, do not create a second score, do not claim market research, and do not invent credit history, buyer information, or financial facts. Explain the supplied Risk Score; it is the authoritative score.

Pool: ${analysisData.pool.businessName}; invoice value AED ${analysisData.pool.totalInvoiceValue}; funding target AED ${analysisData.pool.fundingTarget}; discount ${analysisData.pool.avgDiscountRate}%; repayment period ${analysisData.pool.avgRepaymentDays} days; available shares ${analysisData.pool.availableShares}; share price AED ${analysisData.pool.sharePrice}; platform fee AED ${analysisData.pool.platformFee}.
Risk Score: ${analysisData.pool.riskScore}/100 (${analysisData.pool.riskLevel}). Exact score breakdown: ${JSON.stringify(analysisData.pool.riskBreakdown || [])}.
Invoices: ${JSON.stringify(analysisData.invoices)}.
Investor profile: risk preference ${analysisData.investorProfile.riskLevel}; investment range ${analysisData.investorProfile.investmentRange}; active exposure AED ${analysisData.investorProfile.activeExposure}.`;
}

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

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed. Only POST requests are supported.' });

  const body = req.body || {};
  const analysisData = body.analysisData;
  if (!analysisData) return res.status(400).json({ error: 'Missing analysisData in request body' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Gemini API key not configured on server' });

  try {
    const prompt = buildPrompt(analysisData);

    // Gemini API format
    const combinedPrompt = `You are a professional financial analyst specializing in invoice financing investments. Provide concise, professional analysis with specific numerical scores and actionable insights. Return ONLY a JSON object as specified.

${prompt}`;

    const payload = {
      contents: [{
        parts: [{
          text: combinedPrompt
        }]
      }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1000,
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
      return res.status(response.status).json({ error: 'Gemini API error', details: text });
    }

    const data = await response.json();
    const content = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]
      ? data.candidates[0].content.parts[0].text
      : '';

    // Try to extract JSON from content
    let parsed = null;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        try { parsed = JSON.parse(match[0]); } catch (e2) { parsed = null; }
      }
    }

    if (!parsed) {
      return res.status(200).json({ error: 'Unable to parse analysis JSON', raw: content });
    }

    return res.status(200).json({ analysis: parsed });
  } catch (err) {
    console.error('Analysis endpoint error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
