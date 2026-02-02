import React from 'react';
import { User, Settings, LogOut, Heart } from 'lucide-react';

interface ProfileProps {
  onResetGoal: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ onResetGoal }) => {
  return (
    <div className="flex flex-col h-full bg-slate-50 p-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-2">
        <User className="text-slate-800 fill-slate-800" />
        Профиль
      </h1>

      <div className="bg-white rounded-3xl p-6 shadow-md border-b-4 border-slate-100 mb-6 flex items-center gap-5">
        <div className="w-20 h-20 bg-lime-100 rounded-full flex items-center justify-center text-4xl shadow-inner ring-4 ring-lime-50">
            🥑
        </div>
        <div>
            <h2 className="text-xl font-bold text-slate-800">ЗОЖ-Мастер</h2>
            <p className="text-slate-500 text-sm font-medium mt-1">Уровень 3 • Зеленый пояс</p>
        </div>
      </div>

      <div className="space-y-4">
        <button className="w-full bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between group active:scale-95 transition-all">
            <div className="flex items-center gap-4 text-slate-700 font-bold">
                <Settings size={22} className="text-slate-400 group-hover:text-lime-500 transition-colors" />
                Настройки
            </div>
        </button>
        <button 
          onClick={onResetGoal}
          className="w-full bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between group active:scale-95 transition-all"
        >
            <div className="flex items-center gap-4 text-slate-700 font-bold">
                <Heart size={22} className="text-slate-400 group-hover:text-red-400 transition-colors" />
                Сменить цель питания
            </div>
        </button>
        <button className="w-full bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between group active:scale-95 transition-all">
            <div className="flex items-center gap-4 text-red-500 font-bold">
                <LogOut size={22} />
                Выйти
            </div>
        </button>
      </div>

      <div className="mt-auto text-center text-slate-400 text-xs font-medium">
        <p>NutriSwap v1.0</p>
        <p>Работает на базе Gemini 3 Pro</p>
      </div>
    </div>
  );
};