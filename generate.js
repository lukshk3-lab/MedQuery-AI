/**
 * MedQuery AI - Vercel Serverless Function
 * Securely proxies requests to the Google Gemini API.
 * The API key is read from Vercel's Environment Variables (process.env.GEMINI_API_KEY).
 */

export default async function handler(req, res) {
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        console.error('GEMINI_API_KEY is not set in environment variables.');
        return res.status(500).json({ error: 'Server configuration error: API key is missing.' });
    }

    try {
        const { prompt, generationConfig } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Missing "prompt" in request body.' });
        }

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const geminiResponse = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: generationConfig || {
                    temperature: 0.3,
                    responseMimeType: "application/json"
                }
            })
        });

        const data = await geminiResponse.json();

        if (!geminiResponse.ok) {
            console.error('Gemini API error:', data);
            return res.status(geminiResponse.status).json({
                error: data?.error?.message || 'Gemini API request failed.'
            });
        }

        return res.status(200).json(data);
    } catch (error) {
        console.error('Serverless function error:', error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
}
