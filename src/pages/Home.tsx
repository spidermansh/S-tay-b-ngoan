import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';
import { PlusCircle, MinusCircle, ChevronRight, Trophy, Plus, Target, Loader2, Sparkles, Bot } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import BottomSheet from '../components/BottomSheet';
import { AddDeedForm } from './AddDeed';
import { clsx } from 'clsx';
import { suggestChallenge } from '../services/aiService';
import AIChat from '../components/AIChat';

const Home = () => {
  const { deeds, getMonthlyScore, getMonthlyRank, userRole, settings } = useApp();
  const [isAddGoodOpen, setIsAddGoodOpen] = useState(false);
  const [isAddBadOpen, setIsAddBadOpen] = useState(false);
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [aiChallenge, setAiChallenge] = useState<{ challengeTitle: string, description: string, rewardPoints: number } | null>(null);
  const [isGeneratingChallenge, setIsGeneratingChallenge] = useState(false);

  const handleGetChallenge = async () => {
    setIsGeneratingChallenge(true);
    try {
      const challenge = await suggestChallenge(deeds, settings.childName);
      setAiChallenge(challenge);
    } catch (error) {
      console.error('Challenge generation failed:', error);
    } finally {
      setIsGeneratingChallenge(false);
    }
  };

  const currentScore = getMonthlyScore(new Date());
  const { rank, emoji } = getMonthlyRank(currentScore);

  const recentDeeds = deeds.slice(0, 5);

  const handleDeedSuccess = () => {
    setIsAddGoodOpen(false);
    setIsAddBadOpen(false);
    setIsFabOpen(false);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header / Score Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[32px] p-8 text-white shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
        <div className="relative z-10 flex flex-col items-center text-center space-y-2">
          <span className="text-indigo-100 text-sm font-medium uppercase tracking-widest">Điểm tháng này</span>
          <motion.h1 
            key={currentScore}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-7xl font-black tracking-tighter drop-shadow-md"
          >
            {currentScore}
          </motion.h1>
          
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-5 py-2 rounded-full mt-4 border border-white/10">
            <span className="text-2xl">{emoji}</span>
            <span className="font-bold text-lg">{rank}</span>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons (Desktop/Tablet or fallback) */}
      {userRole === 'parent' && (
        <div className="grid grid-cols-2 gap-4">
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsAddGoodOpen(true)}
            className="flex flex-col items-center justify-center bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-100 dark:border-emerald-900/30 rounded-3xl p-5 transition-all group"
          >
            <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white mb-3 shadow-lg shadow-emerald-200 dark:shadow-emerald-900/40 group-hover:scale-110 transition-transform">
              <PlusCircle size={32} />
            </div>
            <span className="font-bold text-emerald-800 dark:text-emerald-400">Việc Tốt</span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-500 mt-1 uppercase font-bold tracking-wider">Thêm điểm</span>
          </motion.button>

          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsAddBadOpen(true)}
            className="flex flex-col items-center justify-center bg-rose-50 dark:bg-rose-900/20 border-2 border-rose-100 dark:border-rose-900/30 rounded-3xl p-5 transition-all group"
          >
            <div className="w-14 h-14 bg-rose-500 rounded-2xl flex items-center justify-center text-white mb-3 shadow-lg shadow-rose-200 dark:shadow-rose-900/40 group-hover:scale-110 transition-transform">
              <MinusCircle size={32} />
            </div>
            <span className="font-bold text-rose-800 dark:text-rose-400">Chưa Tốt</span>
            <span className="text-[10px] text-rose-600 dark:text-rose-500 mt-1 uppercase font-bold tracking-wider">Trừ điểm</span>
          </motion.button>
        </div>
      )}

      {/* AI Challenge Section */}
      <div className="px-2">
        {!aiChallenge ? (
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleGetChallenge}
            disabled={isGeneratingChallenge}
            className="w-full bg-gradient-to-br from-amber-400 to-orange-500 p-6 rounded-[32px] text-white shadow-lg shadow-orange-100 dark:shadow-none flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-2xl">
                {isGeneratingChallenge ? <Loader2 size={24} className="animate-spin" /> : <Target size={24} />}
              </div>
              <div className="text-left">
                <h3 className="font-bold text-lg">Thử thách AI</h3>
                <p className="text-xs text-orange-50">Nhận nhiệm vụ đặc biệt từ AI</p>
              </div>
            </div>
            <ChevronRight size={20} className="opacity-50 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-amber-400 to-orange-500 p-6 rounded-[32px] text-white shadow-lg relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles size={80} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <Trophy size={16} className="text-amber-200" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-100">Nhiệm vụ tuần mới</span>
              </div>
              <h3 className="text-xl font-black mb-1">{aiChallenge.challengeTitle}</h3>
              <p className="text-sm text-orange-50 leading-snug mb-4">{aiChallenge.description}</p>
              <div className="flex items-center justify-between">
                <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold">
                  Thưởng: +{aiChallenge.rewardPoints} điểm
                </div>
                <button 
                  onClick={() => setAiChallenge(null)}
                  className="text-[10px] font-bold uppercase tracking-widest text-orange-200 hover:text-white"
                >
                  Đổi thử thách
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Hoạt động gần đây</h3>
          <Link to="/stats" className="text-sm text-indigo-600 dark:text-indigo-400 font-bold flex items-center hover:underline">
            Tất cả <ChevronRight size={18} />
          </Link>
        </div>

        {recentDeeds.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 dark:bg-slate-900/50 rounded-[32px] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <Trophy className="mx-auto text-slate-300 dark:text-slate-700 mb-3" size={48} />
            <p className="text-slate-400 dark:text-slate-500 font-medium">Chưa có hoạt động nào.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {recentDeeds.map((deed, index) => (
                <motion.div 
                  key={deed.id} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-sm"
                >
                  <div className="flex items-center gap-4">
                    <div className={clsx(
                      "w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm",
                      deed.type === 'good' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'
                    )}>
                      {deed.type === 'good' ? '👍' : '👎'}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">{deed.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        {deed.category && (
                          <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                            {deed.category}
                          </span>
                        )}
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                          {format(new Date(deed.timestamp), "HH:mm, dd/MM", { locale: vi })}
                        </p>
                      </div>
                    </div>
                  </div>
                  <span className={clsx(
                    "font-black text-xl",
                    deed.type === 'good' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  )}>
                    {deed.type === 'good' ? '+' : '-'}{deed.points}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Floating Action Button (FAB) */}
      {userRole === 'parent' && (
        <div className="fixed bottom-24 right-6 z-40 flex flex-col items-end gap-3">
          <AnimatePresence>
            {isFabOpen && (
              <>
                <motion.button
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, y: 20 }}
                  onClick={() => {
                    setIsAiChatOpen(true);
                    setIsFabOpen(false);
                  }}
                  className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-full shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40 font-bold"
                >
                  <Bot size={20} /> Trợ lý AI
                </motion.button>
                <motion.button
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, y: 20 }}
                  onClick={() => setIsAddGoodOpen(true)}
                  className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2.5 rounded-full shadow-lg shadow-emerald-200 dark:shadow-emerald-900/40 font-bold"
                >
                  <PlusCircle size={20} /> Việc Tốt
                </motion.button>
                <motion.button
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, y: 20 }}
                  onClick={() => setIsAddBadOpen(true)}
                  className="flex items-center gap-2 bg-rose-500 text-white px-4 py-2.5 rounded-full shadow-lg shadow-rose-200 dark:shadow-rose-900/40 font-bold"
                >
                  <MinusCircle size={20} /> Chưa Tốt
                </motion.button>
              </>
            )}
          </AnimatePresence>
          
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsFabOpen(!isFabOpen)}
            className={clsx(
              "w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all duration-300",
              isFabOpen ? "bg-slate-800 dark:bg-slate-700 rotate-45" : "bg-indigo-600 shadow-indigo-200 dark:shadow-indigo-900/40"
            )}
          >
            <Plus size={32} />
          </motion.button>
        </div>
      )}

      {/* AI Chat Component */}
      <AIChat isOpen={isAiChatOpen} onClose={() => setIsAiChatOpen(false)} />

      {/* Bottom Sheets */}
      <BottomSheet 
        isOpen={isAddGoodOpen} 
        onClose={() => setIsAddGoodOpen(false)} 
        title="Khen ngợi bé"
      >
        <AddDeedForm type="good" isEmbedded onSuccess={handleDeedSuccess} />
      </BottomSheet>

      <BottomSheet 
        isOpen={isAddBadOpen} 
        onClose={() => setIsAddBadOpen(false)} 
        title="Nhắc nhở bé"
      >
        <AddDeedForm type="bad" isEmbedded onSuccess={handleDeedSuccess} />
      </BottomSheet>
    </div>
  );
};

export default Home;
