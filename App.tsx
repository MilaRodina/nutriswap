import React, { useState } from 'react';
import { ShoppingList } from './components/ShoppingList';
import { ProgressDashboard } from './components/ProgressDashboard';
import { Profile } from './components/Profile';
import { SwapModal } from './components/SwapModal';
import { GoalSelection } from './components/GoalSelection';
import { Tab, ProductItem, Badge, UserStats, SwapOption, NutritionalGoal } from './types';
import { List, Trophy, User } from 'lucide-react';

const INITIAL_ITEMS: ProductItem[] = [
  { id: '1', name: 'Белый хлеб', isBought: false, isHealthySwap: false },
  { id: '2', name: 'Кока-кола', isBought: false, isHealthySwap: false },
];

const INITIAL_BADGES: Badge[] = [
  { id: '1', name: 'Первая замена', description: 'Сделана первая полезная замена', icon: '🌱', unlocked: false },
  { id: '2', name: 'Цельное зерно', description: 'Выбраны цельнозерновые продукты', icon: '🍞', unlocked: false },
  { id: '3', name: 'Без сахара', description: 'Отказ от сладких напитков', icon: '🥤', unlocked: false },
  { id: '4', name: 'Король овощей', description: 'Больше зелени в корзине', icon: '🥬', unlocked: false },
  { id: '5', name: 'Водный баланс', description: 'Выбрана вода', icon: '💧', unlocked: false },
  { id: '6', name: 'Снэки с умом', description: 'Полезные перекусы', icon: '🥜', unlocked: false },
];

const App: React.FC = () => {
  const [selectedGoal, setSelectedGoal] = useState<NutritionalGoal | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.List);
  const [items, setItems] = useState<ProductItem[]>(INITIAL_ITEMS);
  const [badges, setBadges] = useState<Badge[]>(INITIAL_BADGES);
  const [stats, setStats] = useState<UserStats>({ totalSwaps: 0, currentStreak: 1, healthScore: 40 });
  
  // Modal State
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [selectedItemForSwap, setSelectedItemForSwap] = useState<ProductItem | null>(null);

  const handleAddItem = (name: string) => {
    const newItem: ProductItem = {
      id: Date.now().toString(),
      name,
      isBought: false,
      isHealthySwap: false,
    };
    setItems(prev => [newItem, ...prev]);
  };

  const handleToggleItem = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, isBought: !item.isBought } : item
    ));
  };

  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleRequestSwap = (item: ProductItem) => {
    setSelectedItemForSwap(item);
    setSwapModalOpen(true);
  };

  const handleAcceptSwap = (originalId: string, suggestion: SwapOption) => {
    setItems(prev => prev.map(item => {
      if (item.id === originalId) {
        return {
          ...item,
          name: suggestion.name,
          originalName: item.name,
          isHealthySwap: true,
          emoji: suggestion.emoji
        };
      }
      return item;
    }));

    // Update Gamification
    setStats(prev => ({
      ...prev,
      totalSwaps: prev.totalSwaps + 1,
      healthScore: Math.min(100, prev.healthScore + 5)
    }));

    // Check for badge unlocks (Simplified logic)
    setBadges(prev => prev.map(b => {
      if (b.id === '1' && !b.unlocked) return { ...b, unlocked: true };
      if (b.id === '3' && suggestion.reason.toLowerCase().includes('сахар') && !b.unlocked) return { ...b, unlocked: true };
      return b;
    }));

    setSwapModalOpen(false);
    setSelectedItemForSwap(null);
  };

  const handleResetGoal = () => {
    setSelectedGoal(null);
  };

  // 1. If no goal selected, show Goal Selection Screen
  if (!selectedGoal) {
    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-2xl relative overflow-hidden">
        <GoalSelection onSelectGoal={setSelectedGoal} />
      </div>
    );
  }

  // 2. Render Main App Tabs
  const renderContent = () => {
    switch (activeTab) {
      case Tab.List:
        return (
          <ShoppingList
            items={items}
            currentGoal={selectedGoal}
            onAddItem={handleAddItem}
            onToggleItem={handleToggleItem}
            onDeleteItem={handleDeleteItem}
            onRequestSwap={handleRequestSwap}
            onResetGoal={handleResetGoal}
          />
        );
      case Tab.Progress:
        return <ProgressDashboard stats={stats} badges={badges} />;
      case Tab.Profile:
        return <Profile onResetGoal={handleResetGoal} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 relative overflow-hidden shadow-2xl">
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {renderContent()}
      </main>

      {/* Swap Modal Overlay */}
      {selectedItemForSwap && (
        <SwapModal
          isOpen={swapModalOpen}
          item={selectedItemForSwap}
          goal={selectedGoal}
          onClose={() => setSwapModalOpen(false)}
          onAcceptSwap={handleAcceptSwap}
        />
      )}

      {/* Bottom Navigation */}
      <nav className="absolute bottom-6 left-4 right-4 bg-white/90 backdrop-blur-md rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/50 p-2 z-40 flex justify-around items-center">
        <button
          onClick={() => setActiveTab(Tab.List)}
          className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all w-20 ${
            activeTab === Tab.List ? 'bg-lime-400 text-white shadow-lg shadow-lime-200 scale-105' : 'text-slate-400 hover:bg-slate-50'
          }`}
        >
          <List size={24} strokeWidth={activeTab === Tab.List ? 3 : 2} />
        </button>
        <button
          onClick={() => setActiveTab(Tab.Progress)}
          className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all w-20 ${
            activeTab === Tab.Progress ? 'bg-lime-400 text-white shadow-lg shadow-lime-200 scale-105' : 'text-slate-400 hover:bg-slate-50'
          }`}
        >
          <Trophy size={24} strokeWidth={activeTab === Tab.Progress ? 3 : 2} />
        </button>
        <button
          onClick={() => setActiveTab(Tab.Profile)}
          className={`flex flex-col items-center gap-1 p-3 rounded-2xl transition-all w-20 ${
            activeTab === Tab.Profile ? 'bg-lime-400 text-white shadow-lg shadow-lime-200 scale-105' : 'text-slate-400 hover:bg-slate-50'
          }`}
        >
          <User size={24} strokeWidth={activeTab === Tab.Profile ? 3 : 2} />
        </button>
      </nav>
    </div>
  );
};

export default App;