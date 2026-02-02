
import { GoogleGenAI, Type } from "@google/genai";
import { SwapOption, NutritionalGoal, PlateAnalysis } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const MODEL_NAME = 'gemini-3-pro-preview';
const VISION_MODEL = 'gemini-2.5-flash-image';

export const analyzeProductImage = async (base64Image: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: VISION_MODEL,
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image
          }
        },
        { text: "Что это за продукт питания на фото? Напиши только название продукта на русском языке, кратко (1-2 слова)." }
      ]
    });
    return response.text?.trim() || null;
  } catch (error) {
    console.error("Vision API Error:", error);
    return null;
  }
};

export const getQuickRecipe = async (productName: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Придумай очень короткий (3-4 шага) и полезный рецепт с использованием продукта: ${productName}. Напиши на русском языке, используй эмодзи.`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text || "Не удалось придумать рецепт прямо сейчас.";
  } catch (error) {
    return "Ой, повар куда-то ушел. Попробуйте позже!";
  }
};

export const getSwapSuggestions = async (productName: string, goal: NutritionalGoal = 'GENERAL'): Promise<SwapOption[] | null> => {
  try {
    let goalInstruction = "";
    switch (goal) {
      case 'PROTEIN':
        goalInstruction = "Цель: МНОГО БЕЛКА. Предлагай продукты с макс. содержанием протеина.";
        break;
      case 'LOW_FAT':
        goalInstruction = "Цель: МАЛО ЖИРА. Предлагай продукты с мин. содержанием жиров.";
        break;
      case 'LOW_CALORIE':
        goalInstruction = "Цель: НИЗКОКАЛОРИЙНОЕ. Предлагай легкие продукты.";
        break;
      default:
        goalInstruction = "Цель: ОБЩЕЕ ЗДОРОВЬЕ. Предлагай натуральные альтернативы.";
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
      Отвечай строго в формате JSON.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSwapAvailable: { type: Type.BOOLEAN },
            alternatives: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  emoji: { type: Type.STRING },
                  healthFacts: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["name", "reason", "emoji", "healthFacts"]
              }
            }
          },
          required: ["isSwapAvailable", "alternatives"]
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    if (!data.isSwapAvailable || !data.alternatives) return null;
    return data.alternatives;
  } catch (error) {
    return null;
  }
};

export const analyzeHarvardPlate = async (items: string[]): Promise<PlateAnalysis | null> => {
  if (items.length === 0) return null;

  try {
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
      
      Верни JSON.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            advice: { type: Type.STRING },
            missingCategory: { type: Type.STRING, nullable: true },
            distribution: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING }, // e.g. "Овощи"
                  value: { type: Type.NUMBER }, // percentage or count
                  categoryKey: { type: Type.STRING } // e.g. "VEGETABLES"
                }
              }
            }
          }
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    
    // Map colors
    const colors: Record<string, string> = {
      'VEGETABLES': '#10b981', // Emerald
      'FRUITS': '#f43f5e', // Rose
      'GRAINS': '#d97706', // Amber
      'PROTEIN': '#3b82f6', // Blue
      'OTHER': '#94a3b8', // Slate
    };

    const finalDistribution = data.distribution.map((d: any) => ({
      name: d.name,
      value: d.value,
      color: colors[d.categoryKey] || '#cbd5e1'
    }));

    return {
      score: data.score,
      advice: data.advice,
      missingCategory: data.missingCategory,
      distribution: finalDistribution
    };

  } catch (error) {
    console.error("Plate Analysis Error", error);
    return null;
  }
};
