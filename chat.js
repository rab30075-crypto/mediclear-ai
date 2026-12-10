export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { reportText, language } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: 'Vercel Settings mein GEMINI_API_KEY nahi mili!' });
    }

    const prompt = `You are a helpful medical communicator. Explain this lab report in ${language} under 3 headings: 1. Plain-Language Summary, 2. General Wellness Tips, 3. 5 Questions to Ask a Doctor.\n\nReport:\n${reportText}`;

    const fullUrl = "https://googleapis.com";

    try {
        const response = await fetch(fullUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();

        if (data.error) {
            return res.status(400).json({ error: data.error.message });
        }

        const reply = data.candidates[0].content.parts[0].text;
        return res.status(200).json({ reply });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}
