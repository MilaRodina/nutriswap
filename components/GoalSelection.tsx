import React from 'react';
import { NutritionalGoal } from '../types';
import { Dumbbell, Droplets, Salad, ArrowRight } from 'lucide-react';

interface GoalSelectionProps {
  onSelectGoal: (goal: NutritionalGoal) => void;
}

export const GoalSelection: React.FC<GoalSelectionProps> = ({ onSelectGoal }) => {
  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-lime-50 via-white to-blue-50 p-6 justify-center">
      <div className="text-center mb-10 animate-fade-in-up">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 text-5xl shadow-xl shadow-lime-100 ring-4 ring-lime-50">
          🎯
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-3">Какая у вас цель?</h1>
        <p className="text-slate-500 max-w-xs mx-auto leading-relaxed">
          Выберите фокус на сегодня, и я помогу собрать самую полезную корзину продуктов.
        </p>
      </div>

      <div className="space-y-4">
        <button
          onClick={() => onSelectGoal('PROTEIN')}
          className="w-full p-5 bg-white border-2 border-white shadow-lg shadow-orange-100 rounded-3xl hover:border-orange-400 hover:scale-[1.02] active:scale-95 transition-all group flex items-center gap-4 text-left relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-orange-50 rounded-bl-full -mr-4 -mt-4 opacity-50 transition-opacity group-hover:opacity-100"></div>
          <div className="w-14 h-14 bg-gradient-to-br from-orange-100 to-orange-200 text-orange-600 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-inner">
            <Dumbbell size={28} />
          </div>
          <div className="flex-1 z-10">
            <h3 className="font-bold text-slate-800 text-lg group-hover:text-orange-600 transition-colors">Больше белка</h3>
            <p className="text-xs text-slate-500 font-medium">Для мышц и сытости</p>
          </div>
          <ArrowRight className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
        </button>

        <button
          onClick={() => onSelectGoal('LOW_FAT')}
          className="w-full p-5 bg-white border-2 border-white shadow-lg shadow-blue-100 rounded-3xl hover:border-blue-400 hover:scale-[1.02] active:scale-95 transition-all group flex items-center gap-4 text-left relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-bl-full -mr-4 -mt-4 opacity-50 transition-opacity group-hover:opacity-100"></div>
          <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-inner">
            <Droplets size={28} />
          </div>
          <div className="flex-1 z-10">
            <h3 className="font-bold text-slate-800 text-lg group-hover:text-blue-600 transition-colors">Меньше жира</h3>
            <p className="text-xs text-slate-500 font-medium">Забота о сердце</p>
          </div>
          <ArrowRight className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
        </button>

        <button
          onClick={() => onSelectGoal('LOW_CALORIE')}
          className="w-full p-5 bg-white border-2 border-white shadow-lg shadow-lime-100 rounded-3xl hover:border-lime-400 hover:scale-[1.02] active:scale-95 transition-all group flex items-center gap-4 text-left relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-lime-50 rounded-bl-full -mr-4 -mt-4 opacity-50 transition-opacity group-hover:opacity-100"></div>
          <div className="w-14 h-14 bg-gradient-to-br from-lime-100 to-lime-200 text-lime-600 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform shadow-inner">
            <Salad size={28} />
          </div>
          <div className="flex-1 z-10">
            <h3 className="font-bold text-slate-800 text-lg group-hover:text-lime-600 transition-colors">Меньше калорий</h3>
            <p className="text-xs text-slate-500 font-medium">Контроль веса</p>
          </div>
          <ArrowRight className="text-slate-300 group-hover:text-lime-500 group-hover:translate-x-1 transition-all" />
        </button>
      </div>
      
      <p className="mt-8 text-center text-xs text-slate-400 font-medium">
        Вы сможете изменить это позже в настройках
      </p>
    </div>
  );
};
