
import React, { useState } from 'react';
import { Plus, Trash2, Check, Sparkles, ShoppingBag, Dumbbell, Droplets, Salad, ChevronDown, Camera, Loader2, PieChart } from 'lucide-react';
import { ProductItem, NutritionalGoal } from '../types';
import { CameraScanner } from './CameraScanner';
import { PlateAnalysisModal } from './PlateAnalysisModal';
import { analyzeProductImage } from '../services/geminiService';

interface ShoppingListProps {
  items: ProductItem[];
  currentGoal: NutritionalGoal;
  onAddItem: (name: string) => void;
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onRequestSwap: (item: ProductItem) => void;
  onResetGoal: () => void;
}

export const ShoppingList: React.FC<ShoppingListProps> = ({
  items,
  currentGoal,
  onAddItem,
  onToggleItem,
  onDeleteItem,
  onRequestSwap,
  onResetGoal
}) => {
  const [newItemName, setNewItemName] = useState('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemName.trim()) {
      onAddItem(newItemName.trim());
      setNewItemName('');
    }
  };

  const handleScan = async (base64: string) => {
    setIsScanning(true);
    const result = await analyzeProductImage(base64);
    if (result) {
      onAddItem(result);
    } else {
      alert("Не удалось распознать продукт. Попробуйте еще раз.");
    }
    setIsScanning(false);
  };

  const getGoalIcon = () => {
    switch(currentGoal) {
      case 'PROTEIN': return <Dumbbell size={16} className="text-orange-500" />;
      case 'LOW_FAT': return <Droplets size={16} className="text-blue-500" />;
      case 'LOW_CALORIE': return <Salad size={16} className="text-lime-600" />;
      default: return <Sparkles size={16} className="text-yellow-500" />;
    }
  };

  const getGoalLabel = () => {
    switch(currentGoal) {
      case 'PROTEIN': return 'Больше белка';
      case 'LOW_FAT': return 'Меньше жира';
      case 'LOW_CALORIE': return 'Меньше калорий';
      default: return 'Общее здоровье';
    }
  };

  return (
    <div className="flex flex-col h-full relative bg-slate-50">
      {isCameraOpen && <CameraScanner onScan={handleScan} onClose={() => setIsCameraOpen(false)} />}
      
      <PlateAnalysisModal 
        items={items} 
        isOpen={isAnalysisOpen} 
        onClose={() => setIsAnalysisOpen(false)}
        onAddRecommendation={(name) => onAddItem(name)}
      />

      {/* Header */}
      <div className="px-6 pt-8 pb-4 bg-white rounded-b-3xl shadow-sm z-10 sticky top-0">
        <div className="flex items-center justify-between mb-3 gap-2">
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2 shrink-0">
            <ShoppingBag className="text-lime-500 fill-lime-100" />
            Список
            </h1>
            
            <div className="flex gap-2 overflow-x-auto no-scrollbar items-center">
                <button 
                  onClick={() => setIsAnalysisOpen(true)}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-red-500 to-rose-600 pl-2.5 pr-3 py-1.5 rounded-full text-white shadow-md shadow-rose-200 hover:shadow-lg hover:scale-105 active:scale-95 transition-all shrink-0"
                >
                    <PieChart size={14} className="text-rose-100 fill-white/10" strokeWidth={2.5} />
                    <span className="text-[9px] font-black uppercase tracking-widest leading-none">БАЛАНС ТАРЕЛКИ</span>
                </button>
                <button 
                  onClick={onResetGoal}
                  className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 border border-slate-100 shadow-sm hover:bg-slate-100 transition-colors shrink-0"
                >
                    {getGoalIcon()}
                    <span className="hidden sm:inline">{getGoalLabel()}</span>
                    <ChevronDown size={14} className="text-slate-400" />
                </button>
            </div>
        </div>
        
        <form onSubmit={handleAdd} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder={isScanning ? "Распознаю продукт..." : "Молоко, хлеб..."}
              disabled={isScanning}
              className="w-full bg-slate-100 text-slate-800 placeholder-slate-400 rounded-2xl py-3.5 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-lime-400 focus:bg-white transition-all shadow-inner disabled:opacity-50"
            />
            {isScanning ? (
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-lime-500">
                <Loader2 className="animate-spin" size={20} />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsCameraOpen(true)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-lime-500 transition-colors"
              >
                <Camera size={20} />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="bg-lime-400 hover:bg-lime-500 text-white p-3.5 rounded-2xl transition-all shadow-md active:scale-90"
          >
            <Plus size={20} strokeWidth={3} />
          </button>
        </form>
      </div>

      {/* List Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24 no-scrollbar">
        <div className="space-y-3">
          {items.filter(i => !i.isBought).length === 0 && items.filter(i => i.isBought).length === 0 && (
            <div className="text-center py-12 text-slate-400 bg-white rounded-3xl border-2 border-dashed border-slate-200">
              <div className="text-6xl mb-4 opacity-50">🥑</div>
              <p className="font-bold text-lg text-slate-500">Ваш список пуст</p>
              <p className="text-sm px-10">Добавьте продукты текстом или просто сфотографируйте их!</p>
            </div>
          )}

          {items.filter(i => !i.isBought).map((item) => (
            <div
              key={item.id}
              className={`group flex items-center justify-between p-4 rounded-2xl border-b-[3px] transition-all duration-300 ${
                item.isHealthySwap 
                  ? 'bg-pistachio-100 border-lime-300 shadow-sm' 
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3 flex-1">
                <button
                  onClick={() => onToggleItem(item.id)}
                  className={`w-7 h-7 rounded-full border-[3px] flex items-center justify-center transition-colors ${
                    item.isBought ? 'bg-lime-400 border-lime-400' : 'border-slate-300 hover:border-lime-400'
                  }`}
                >
                  {item.isBought && <Check size={16} className="text-white" strokeWidth={3} />}
                </button>
                <div className="flex flex-col">
                  <span className="text-slate-800 font-bold text-lg flex items-center gap-2">
                    {item.name} {item.emoji}
                  </span>
                  {item.originalName && (
                    <span className="text-xs text-lime-700 font-semibold flex items-center gap-1">
                      <Sparkles size={10} />
                      Вместо: {item.originalName}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!item.isHealthySwap && !item.originalName && (
                  <button
                    onClick={() => onRequestSwap(item)}
                    className="p-2.5 bg-blue-50 text-blue-500 rounded-xl hover:bg-blue-100 hover:text-blue-600 transition-colors shadow-sm"
                  >
                    <Sparkles size={20} className="animate-pulse" />
                  </button>
                )}
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="p-2.5 text-slate-300 hover:text-red-400 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {items.filter(i => i.isBought).length > 0 && (
          <div className="pt-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[2px] mb-3 px-2 flex items-center gap-2">
              <Check size={14} strokeWidth={3} />
              В корзине ({items.filter(i => i.isBought).length})
            </h3>
            <div className="space-y-2 opacity-60">
              {items.filter(i => i.isBought).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-200/50 border border-transparent"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onToggleItem(item.id)}
                      className="w-6 h-6 rounded-full bg-slate-400 border-2 border-slate-400 flex items-center justify-center"
                    >
                      <Check size={14} className="text-white" />
                    </button>
                    <span className="text-slate-500 font-medium line-through decoration-slate-400 decoration-2">
                      {item.name}
                    </span>
                  </div>
                  <button onClick={() => onDeleteItem(item.id)} className="text-slate-300">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
