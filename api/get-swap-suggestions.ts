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
    const { productName, goal = 'GENERAL' } = req.body;

    if (!productName) {
      return res.status(400).json({ error: 'productName is required' });
    }

    let goalInstruction = '';
    switch (goal) {
      case 'PROTEIN':
        goalInstruction = 'Цель: МНОГО БЕЛКА. Предлагай продукты с макс. содержанием протеина.';
        break;
      case 'LOW_FAT':
        goalInstruction = 'Цель: МАЛО ЖИРА. Предлагай продукты с мин. содержанием жиров.';
        break;
      case 'LOW_CALORIE':
        goalInstruction = 'Цель: НИЗКОКАЛОРИЙНОЕ. Предлагай легкие продукты.';
        break;
      default:
        goalInstruction = 'Цель: ОБЩЕЕ ЗДОРОВЬЕ. Предлагай натуральные альтернативы.';
    }

    const prompt = `
      Ты эксперт по питанию. Продукт: "${productName}".
      ${goalInstruction}

      КРИТИЧЕСКОЕ ПРАВИЛО: Предлагай только ПРОСТЫЕ, БАЗОВЫЕ и ДОСТУПНЫЕ продукты, которые можно купить в любом магазине у дома.
      Избегай дорогих деликатесов, экзотики или специфических фитнес-товаров.
      Например:
      - Вместо вяленой говядины (джерки) предложи вареное яйцо, куриную грудку или творог.
      - Вместо ягод годжи или семян чиа предложи яблоко, морковь или орехи.
      - Вместо дорогого протеинового батончика предложи натуральный йогурт или стакан кефира.

      Найди 2-3 лучшие здоровые альтернативы на РУССКОМ языке.

      Отвечай СТРОГО в формате JSON:
      {
        "isSwapAvailable": true/false,
        "alternatives": [
          {
            "name": "название продукта",
            "reason": "почему это хорошая замена",
            "emoji": "эмодзи продукта",
            "healthFacts": ["факт 1", "факт 2"]
          }
        ]
      }
    `;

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
            role: 'system',
            content: 'Ты эксперт по здоровому питанию. Отвечай только валидным JSON без markdown.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 800,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Polza API error:', errorText);
      return res.status(response.status).json({ error: 'AI API error' });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '{}';

    const parsed = JSON.parse(content);

    if (!parsed.isSwapAvailable || !parsed.alternatives) {
      return res.status(200).json({ alternatives: null });
    }

    return res.status(200).json({ alternatives: parsed.alternatives });
  } catch (error) {
    console.error('Error getting swap suggestions:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
