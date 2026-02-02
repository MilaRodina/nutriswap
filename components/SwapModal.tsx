
import React, { useEffect, useState } from 'react';
import { X, Loader2, Sparkles, CheckCircle2, ChefHat, BookOpen } from 'lucide-react';
import { ProductItem, SwapOption, NutritionalGoal } from '../types';
import { getSwapSuggestions, getQuickRecipe } from '../services/geminiService';

interface SwapModalProps {
  item: ProductItem;
  goal: NutritionalGoal;
  isOpen: boolean;
  onClose: () => void;
  onAcceptSwap: (originalId: string, suggestion: SwapOption) => void;
}

export const SwapModal: React.FC<SwapModalProps> = ({ item, goal, isOpen, onClose, onAcceptSwap }) => {
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<SwapOption[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [recipe, setRecipe] = useState<string | null>(null);
  const [isRecipeLoading, setIsRecipeLoading] = useState(false);

  const getGoalText = (g: NutritionalGoal) => {
    switch (g) {
        case 'PROTEIN': return 'Много белка';
        case 'LOW_FAT': return 'Мало жира';
        case 'LOW_CALORIE': return 'Мало калорий';
        default: return 'Здоровое питание';
    }
  }

  const handleGetRecipe = async (productName: string) => {
    setIsRecipeLoading(true);
    const result = await getQuickRecipe(productName);
    setRecipe(result);
    setIsRecipeLoading(false);
  };

  useEffect(() => {
    if (isOpen && item) {
      setLoading(true);
      setError(null);
      setSuggestions(null);
      setSelectedOptionIndex(null);
      setRecipe(null);

      getSwapSuggestions(item.name, goal)
        .then((result) => {
          if (result && result.length > 0) {
            setSuggestions(result);
          } else {
            setError("Этот продукт и так отличный, или я не нашел лучшей замены!");
          }
        })
        .catch(() => setError("Сбой связи с сервером AI."))
        .finally(() => setLoading(false));
    }
  }, [isOpen, item, goal]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-sm bg-white rounded-[40px] shadow-2xl overflow-hidden transform transition-all scale-100 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="relative p-6 pb-4 bg-gradient-to-br from-slate-50 to-emerald-50 z-10 text-center border-b border-white/50">
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 z-10 p-2 bg-white/60 rounded-full text-slate-500 hover:bg-white transition-colors"
            >
              <X size={20} />
            </button>
            
            <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl mb-4 text-4xl ring-4 ring-white/50 transform -rotate-3 transition-transform hover:rotate-0">
                    {loading ? <Loader2 className="animate-spin text-emerald-500" /> : '💡'}
                </div>
                <h2 className="text-2xl font-black text-slate-800 leading-tight mb-2">
                    {loading ? 'Анализирую...' : `Замены для ${item.name}`}
                </h2>
                {!loading && !error && (
                    <span className="inline-block px-4 py-1.5 bg-emerald-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                        ЦЕЛЬ: {getGoalText(goal)}
                    </span>
                )}
            </div>
        </div>

        {/* Content Area */}
        <div className="overflow-y-auto p-5 bg-slate-50 flex-1 no-scrollbar">
            {loading && (
                <div className="space-y-4 animate-pulse opacity-60">
                    <div className="h-28 bg-slate-200 rounded-3xl"></div>
                    <div className="h-28 bg-slate-200 rounded-3xl"></div>
                </div>
            )}

            {!loading && error && (
                <div className="text-center py-10 bg-white rounded-[32px] p-6 shadow-sm">
                    <div className="text-6xl mb-4">⭐</div>
                    <p className="font-bold text-slate-600 mb-8 leading-relaxed text-lg">{error}</p>
                    <button onClick={onClose} className="w-full py-4 bg-slate-100 hover:bg-slate-200 rounded-2xl font-black text-slate-600 transition-colors">
                        Оставить как есть
                    </button>
                </div>
            )}

            {!loading && suggestions && (
                <div className="space-y-4 pb-24">
                    {suggestions.map((option, idx) => {
                        const isSelected = selectedOptionIndex === idx;
                        return (
                            <div key={idx} className="space-y-2">
                                <div 
                                    onClick={() => { setSelectedOptionIndex(idx); setRecipe(null); }}
                                    className={`relative p-5 rounded-[32px] border-2 cursor-pointer transition-all duration-300 ${
                                        isSelected 
                                        ? 'bg-white border-emerald-400 shadow-xl scale-[1.02]' 
                                        : 'bg-white/50 border-transparent shadow-sm hover:border-emerald-100 hover:bg-white'
                                    }`}
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="text-5xl pt-1 transform transition-transform group-hover:scale-110">{option.emoji}</div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center mb-1.5">
                                                <h3 className="font-black text-slate-800 text-lg leading-tight">{option.name}</h3>
                                                {isSelected && <CheckCircle2 size={24} className="text-emerald-500 fill-white" />}
                                            </div>
                                            <p className="text-sm text-slate-500 font-medium leading-snug mb-4">{option.reason}</p>
                                            
                                            <div className="flex flex-wrap gap-2">
                                                {option.healthFacts.map((fact, i) => (
                                                    <span key={i} className="text-[9px] px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full font-bold uppercase tracking-wider border border-emerald-100/50">
                                                        {fact}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                {isSelected && (
                                    <div className="px-2">
                                        {!recipe ? (
                                            <button 
                                              onClick={() => handleGetRecipe(option.name)}
                                              disabled={isRecipeLoading}
                                              className="w-full py-3 bg-emerald-500/10 text-emerald-600 rounded-2xl text-[10px] font-black flex items-center justify-center gap-2 hover:bg-emerald-500/20 transition-colors border border-emerald-200/50"
                                            >
                                                {isRecipeLoading ? <Loader2 className="animate-spin" size={16} /> : <ChefHat size={16} />}
                                                ПОСМОТРЕТЬ РЕЦЕПТ
                                            </button>
                                        ) : (
                                            <div className="bg-white p-5 rounded-[28px] border-2 border-emerald-100 shadow-inner animate-fade-in text-[13px] leading-relaxed text-slate-600 font-medium italic">
                                                <div className="flex items-center gap-2 mb-3 text-emerald-600 font-black uppercase tracking-widest text-[10px]">
                                                    <BookOpen size={14} /> ИИ-Рецепт:
                                                </div>
                                                {recipe}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>

        {/* Action Button */}
        {!loading && suggestions && (
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-white/90 backdrop-blur-xl border-t border-slate-100 shadow-[0_-10px_40px_rgba(0,0,0,0.06)]">
                <button 
                    disabled={selectedOptionIndex === null}
                    onClick={() => selectedOptionIndex !== null && onAcceptSwap(item.id, suggestions[selectedOptionIndex])}
                    className={`w-full py-4.5 rounded-[20px] font-black text-base flex items-center justify-center gap-3 transition-all active:scale-95 ${
                        selectedOptionIndex !== null
                        ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-100' 
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                >
                    <Sparkles size={20} className={selectedOptionIndex !== null ? "animate-pulse" : ""} />
                    {selectedOptionIndex !== null ? 'ЗАМЕНИТЬ В СПИСКЕ' : 'ВЫБЕРИТЕ ПРОДУКТ'}
                </button>
            </div>
        )}

      </div>
    </div>
  );
};
