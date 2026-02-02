
import React, { useEffect, useState } from 'react';
import { X, Loader2, PieChart as PieChartIcon, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { analyzeHarvardPlate } from '../services/geminiService';
import { ProductItem, PlateAnalysis } from '../types';

interface PlateAnalysisModalProps {
  items: ProductItem[];
  isOpen: boolean;
  onClose: () => void;
  onAddRecommendation: (itemName: string) => void;
}

export const PlateAnalysisModal: React.FC<PlateAnalysisModalProps> = ({ items, isOpen, onClose, onAddRecommendation }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PlateAnalysis | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      const productNames = items.filter(i => !i.isBought).map(i => i.name);
      
      // If list is empty or very small, handle gracefully (optional)
      if (productNames.length === 0) {
        setLoading(false);
        return;
      }

      analyzeHarvardPlate(productNames)
        .then(result => setData(result))
        .catch(() => setData(null))
        .finally(() => setLoading(false));
    }
  }, [isOpen, items]);

  const extractRecommendation = (advice: string): string | null => {
    // Simple heuristic to extract a product name from advice if possible, 
    // or just let user manually add. For now, we will just use the advice text.
    return null; 
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-sm bg-white rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-scale-in">
        
        {/* Header */}
        <div className="p-6 bg-slate-50 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
             <div className="bg-lime-100 p-2.5 rounded-full text-lime-600">
                <PieChartIcon size={24} />
             </div>
             <div>
               <h2 className="text-xl font-black text-slate-800">Баланс тарелки</h2>
               <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Гарвардский метод</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 bg-white rounded-full text-slate-400 hover:text-slate-600 shadow-sm">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 flex-1 no-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400 space-y-4">
               <Loader2 size={48} className="animate-spin text-lime-500" />
               <p className="font-medium animate-pulse">Изучаю вашу корзину...</p>
            </div>
          ) : !data ? (
            <div className="text-center py-10">
               <p className="text-slate-500">Добавьте продукты в список, чтобы я мог проанализировать ваш рацион.</p>
            </div>
          ) : (
            <div className="space-y-8">
              
              {/* Score & Chart */}
              <div className="relative h-64 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.distribution}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        cornerRadius={8}
                        stroke="none"
                      >
                        {data.distribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontWeight: 'bold'}}
                        formatter={(value: number) => `${value}%`}
                      />
                    </PieChart>
                 </ResponsiveContainer>
                 
                 {/* Center Score */}
                 <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-4xl font-black text-slate-800">{data.score}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Баллов</span>
                 </div>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap justify-center gap-3">
                 {data.distribution.map((item, idx) => (
                   <div key={idx} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: item.color}}></div>
                      <span className="text-xs font-bold text-slate-600">{item.name}</span>
                   </div>
                 ))}
              </div>

              {/* Advice Card */}
              <div className={`p-5 rounded-3xl border-l-[6px] shadow-sm ${data.score > 70 ? 'bg-emerald-50 border-emerald-400' : 'bg-amber-50 border-amber-400'}`}>
                 <div className="flex items-start gap-3">
                    {data.score > 70 ? (
                      <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={24} />
                    ) : (
                      <AlertCircle className="text-amber-500 shrink-0 mt-0.5" size={24} />
                    )}
                    <div>
                      <h3 className={`font-black text-sm uppercase tracking-wide mb-1 ${data.score > 70 ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {data.score > 70 ? 'Отличный баланс!' : 'Есть над чем поработать'}
                      </h3>
                      <p className="text-sm font-medium text-slate-700 leading-relaxed">
                        {data.advice}
                      </p>
                    </div>
                 </div>
              </div>

              {/* Missing Category CTA */}
              {data.missingCategory && (
                <div className="text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Чего не хватает?</p>
                    <button 
                      onClick={onClose}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-2xl font-bold text-sm hover:bg-slate-700 transition-colors"
                    >
                      Добавить {data.missingCategory.toLowerCase()} <ArrowRight size={16} />
                    </button>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
};
