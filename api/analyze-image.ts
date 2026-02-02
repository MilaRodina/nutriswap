import type { VercelRequest, VercelResponse } from '@vercel/node';

const POLZA_API_URL = 'https://api.polza.ai/api/v1/chat/completions';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.POLZA_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'POLZA_API_KEY not configured' });
  }

  try {
    const { base64Image } = req.body;

    if (!base64Image) {
      return res.status(400).json({ error: 'base64Image is required' });
    }

    const response = await fetch(POLZA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`,
                },
              },
              {
                type: 'text',
                text: 'Что это за продукт питания на фото? Напиши только название продукта на русском языке, кратко (1-2 слова).',
              },
            ],
          },
        ],
        max_tokens: 50,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Polza API error:', errorText);
      return res.status(response.status).json({ error: 'AI API error' });
    }

    const data = await response.json();
    const productName = data.choices?.[0]?.message?.content?.trim() || null;

    return res.status(200).json({ productName });
  } catch (error) {
    console.error('Error analyzing image:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
