import { SwapOption, NutritionalGoal, PlateAnalysis } from "../types";

export const analyzeProductImage = async (base64Image: string): Promise<string | null> => {
  try {
    const response = await fetch('/api/analyze-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ base64Image }),
    });

    if (!response.ok) {
      console.error('Error analyzing image:', response.status);
      return null;
    }

    const data = await response.json();
    return data.productName || null;
  } catch (error) {
    console.error('Vision API Error:', error);
    return null;
  }
};

export const getQuickRecipe = async (productName: string): Promise<string> => {
  try {
    const response = await fetch('/api/get-recipe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ productName }),
    });

    if (!response.ok) {
      return 'Ой, повар куда-то ушел. Попробуйте позже!';
    }

    const data = await response.json();
    return data.recipe || 'Не удалось придумать рецепт прямо сейчас.';
  } catch (error) {
    return 'Ой, повар куда-то ушел. Попробуйте позже!';
  }
};

export const getSwapSuggestions = async (productName: string, goal: NutritionalGoal = 'GENERAL'): Promise<SwapOption[] | null> => {
  try {
    const response = await fetch('/api/get-swap-suggestions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ productName, goal }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.alternatives || null;
  } catch (error) {
    return null;
  }
};

export const analyzeHarvardPlate = async (items: string[]): Promise<PlateAnalysis | null> => {
  if (items.length === 0) return null;

  try {
    const response = await fetch('/api/analyze-plate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ items }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return {
      score: data.score,
      advice: data.advice,
      missingCategory: data.missingCategory,
      distribution: data.distribution,
    };
  } catch (error) {
    console.error('Plate Analysis Error', error);
    return null;
  }
};
