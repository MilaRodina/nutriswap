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
    const { productName } = req.body;

    if (!productName) {
      return res.status(400).json({ error: 'productName is required' });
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
            content: `Придумай очень короткий (3-4 шага) и полезный рецепт с использованием продукта: ${productName}. Напиши на русском языке, используй эмодзи.`,
          },
        ],
        max_tokens: 300,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Polza API error:', errorText);
      return res.status(response.status).json({ error: 'AI API error' });
    }

    const data = await response.json();
    const recipe = data.choices?.[0]?.message?.content || 'Не удалось придумать рецепт прямо сейчас.';

    return res.status(200).json({ recipe });
  } catch (error) {
    console.error('Error getting recipe:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
