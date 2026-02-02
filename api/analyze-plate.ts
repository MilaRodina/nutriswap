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
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'items array is required' });
    }

    const prompt = `
      Проанализируй этот список продуктов: ${JSON.stringify(items)}.
      Сравни его с принципом "Гарвардской тарелки здорового питания" (Harvard Healthy Eating Plate).

      1. Распредели каждый продукт в одну из категорий:
         - VEGETABLES (Овощи)
         - FRUITS (Фрукты)
         - GRAINS (Зерновые/Крупы/Хлеб)
         - PROTEIN (Белки: Мясо, Рыба, Яйца, Бобовые)
         - OTHER (Сладости, Снэки, Соусы, Жиры, Напитки и прочее)

      2. Посчитай примерный процент каждой категории.

      3. Дай совет на РУССКОМ языке (advice):
         - Если чего-то не хватает (например, мало овощей), посоветуй добавить КОНКРЕТНЫЙ ПРОСТОЙ продукт (например: "Купите огурцы или капусту").
         - Если много "OTHER", посоветуй убрать лишнее.
         - Совет должен быть коротким, дружелюбным и полезным.

      4. MissingCategory: Напиши название категории, которой критически не хватает (или null, если все ок).

      5. Score: Оценка сбалансированности от 0 до 100.

      Отвечай СТРОГО в формате JSON:
      {
        "score": число,
        "advice": "текст совета",
        "missingCategory": "категория или null",
        "distribution": [
          {"name": "Овощи", "value": число, "categoryKey": "VEGETABLES"},
          {"name": "Фрукты", "value": число, "categoryKey": "FRUITS"},
          {"name": "Зерновые", "value": число, "categoryKey": "GRAINS"},
          {"name": "Белки", "value": число, "categoryKey": "PROTEIN"},
          {"name": "Прочее", "value": число, "categoryKey": "OTHER"}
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
        max_tokens: 600,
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

    const colors: Record<string, string> = {
      'VEGETABLES': '#10b981',
      'FRUITS': '#f43f5e',
      'GRAINS': '#d97706',
      'PROTEIN': '#3b82f6',
      'OTHER': '#94a3b8',
    };

    const finalDistribution = (parsed.distribution || []).map((d: { name: string; value: number; categoryKey: string }) => ({
      name: d.name,
      value: d.value,
      color: colors[d.categoryKey] || '#cbd5e1',
    }));

    return res.status(200).json({
      score: parsed.score,
      advice: parsed.advice,
      missingCategory: parsed.missingCategory,
      distribution: finalDistribution,
    });
  } catch (error) {
    console.error('Error analyzing plate:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
