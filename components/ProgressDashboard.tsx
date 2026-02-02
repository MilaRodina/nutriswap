import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Badge, UserStats } from '../types';
import { Trophy, Award, TrendingUp } from 'lucide-react';

interface ProgressDashboardProps {
  stats: UserStats;
  badges: Badge[];
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({ stats, badges }) => {
  
  // Mock data for the chart based on current stats
  const chartData = [
    { name: 'Пн', score: 20 },
    { name: 'Вт', score: 45 },
    { name: 'Ср', score: 30 },
    { name: 'Чт', score: 60 },
    { name: 'Пт', score: stats.healthScore },
    { name: 'Сб', score: 0 },
    { name: 'Вс', score: 0 },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 pb-24 overflow-y-auto">
      <div className="px-6 py-8 bg-white rounded-b-3xl shadow-sm mb-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Trophy className="text-tangerine-400 fill-tangerine-400" />
            Мой прогресс
        </h1>

        <div className="grid grid-cols-2 gap-4">
            <div className="bg-pistachio-100 rounded-2xl p-4 border-b-4 border-pistachio-200">
                <div className="text-sm text-slate-600 font-bold mb-1 opacity-80">Всего замен</div>
                <div className="text-4xl font-bold text-slate-800">{stats.totalSwaps}</div>
            </div>
            <div className="bg-orange-100 rounded-2xl p-4 border-b-4 border-orange-200">
                <div className="text-sm text-slate-600 font-bold mb-1 opacity-80">Дней подряд</div>
                <div className="text-4xl font-bold text-slate-800 flex items-center gap-1">
                    {stats.currentStreak} <span className="text-2xl">🔥</span>
                </div>
            </div>
        </div>
      </div>

      <div className="px-6 mb-8">
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-700">Баллы здоровья</h2>
            <TrendingUp className="text-lime-500" size={24} />
        </div>
        <div className="h-52 bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 600}} />
                    <Tooltip 
                        cursor={{fill: '#f1f5f9', radius: 8}} 
                        contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold', color: '#334155'}} 
                        labelStyle={{color: '#94a3b8'}}
                    />
                    <Bar dataKey="score" radius={[6, 6, 6, 6]} barSize={32}>
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 4 ? '#a3e635' : '#e2e8f0'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      <div className="px-6">
        <h2 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
            <Award className="text-blue-400 fill-blue-400" />
            Достижения
        </h2>
        <div className="grid grid-cols-3 gap-3">
            {badges.map((badge) => (
                <div 
                    key={badge.id}
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center p-2 text-center transition-all duration-300 ${
                        badge.unlocked 
                            ? 'bg-white shadow-md border-b-4 border-slate-100 scale-100' 
                            : 'bg-slate-100 opacity-60 grayscale scale-95 shadow-inner'
                    }`}
                >
                    <span className="text-4xl mb-2 filter drop-shadow-sm transform hover:scale-110 transition-transform cursor-default">{badge.icon}</span>
                    <span className="text-[10px] font-bold text-slate-600 leading-tight">{badge.name}</span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};
