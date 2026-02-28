import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, isFuture } from 'date-fns';
import { vi } from 'date-fns/locale';
import { clsx } from 'clsx';
import { Download, Trophy, Star, ThumbsUp, AlertTriangle, BookOpen, Loader2, Volume2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generatePersonalizedStory } from '../services/aiService';

const Report = () => {
  const { deeds, getMonthlyScore, getMonthlyRank, getWeeklyScore, getWeeklyRank, settings } = useApp();
  const today = new Date();
  const currentMonthLabel = format(today, 'MM/yyyy');
  
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [story, setStory] = useState<string | null>(null);

  const handleGenerateStory = async () => {
    setIsGeneratingStory(true);
    try {
      const result = await generatePersonalizedStory(deeds, settings.childName);
      setStory(result || null);
    } catch (error) {
      console.error('Story generation failed:', error);
    } finally {
      setIsGeneratingStory(false);
    }
  };
  
  const score = getMonthlyScore(today);
  const { rank, color, emoji } = getMonthlyRank(score);

  const weeklyScore = getWeeklyScore(today);
  const weeklyRank = getWeeklyRank(weeklyScore);

  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const calendarData = useMemo(() => {
    return days.map(day => {
      const dayDeeds = deeds.filter(d => isSameDay(d.timestamp, day));
      const totalPoints = dayDeeds.reduce((acc, curr) => {
        return curr.type === 'good' ? acc + curr.points : acc - curr.points;
      }, 0);
      
      let status: 'good' | 'bad' | 'neutral' | 'none' = 'none';
      if (dayDeeds.length > 0) {
        if (totalPoints > 0) status = 'good';
        else if (totalPoints < 0) status = 'bad';
        else status = 'neutral';
      }

      return {
        day,
        status,
        points: totalPoints,
        count: dayDeeds.length
      };
    });
  }, [deeds, days]);

  const stats = useMemo(() => {
    const goodDays = calendarData.filter(d => d.status === 'good').length;
    const badDays = calendarData.filter(d => d.status === 'bad').length;
    const neutralDays = calendarData.filter(d => d.status === 'neutral').length;
    return { goodDays, badDays, neutralDays };
  }, [calendarData]);

  const getSuggestion = () => {
    if (score >= 50) return { text: "Thưởng: Đi chơi công viên, mua đồ chơi nhỏ, hoặc xem phim cùng gia đình!", icon: Trophy, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-100 dark:bg-purple-900/20" };
    if (score >= 30) return { text: "Thưởng: Thêm 30 phút chơi game hoặc ăn món yêu thích.", icon: Star, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-100 dark:bg-emerald-900/20" };
    if (score >= 10) return { text: "Khích lệ: Cần cố gắng hơn để nhận quà nhé!", icon: ThumbsUp, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-900/20" };
    return { text: "Nhắc nhở: Giảm thời gian xem TV, cần nghiêm túc hơn.", icon: AlertTriangle, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-100 dark:bg-orange-900/20" };
  };

  const suggestion = getSuggestion();
  const SuggestionIcon = suggestion.icon;

  const handleExport = () => {
    const monthlyDeeds = deeds.filter(d => d.timestamp >= monthStart.getTime() && d.timestamp <= monthEnd.getTime());
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Ngay,Hanh vi,Loai,Diem,Ghi chu\n"
      + monthlyDeeds.map(d => {
          const dateStr = format(new Date(d.timestamp), 'dd/MM/yyyy HH:mm');
          return `${dateStr},"${d.title}",${d.type === 'good' ? 'Tot' : 'Chua Tot'},${d.type === 'good' ? '+' : '-'}${d.points},"${d.description || ''}"`;
        }).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bao_cao_thang_${currentMonthLabel.replace('/', '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-24 px-4">
      <div className="px-2 mt-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Báo cáo tháng</h1>
        <p className="text-slate-400 dark:text-slate-500 text-sm font-bold uppercase tracking-widest mt-1">
          Tháng {currentMonthLabel}
        </p>
      </div>

      {/* Score Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-xl shadow-slate-200 dark:shadow-none flex flex-col items-center text-center border border-slate-100 dark:border-slate-800 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        
        <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center text-5xl mb-4 shadow-inner">
          {emoji}
        </div>
        
        <h2 className={`text-5xl font-black ${color} mb-1`}>{score}</h2>
        <p className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest text-[10px]">Tổng Điểm Tháng</p>
        
        <div className={`mt-6 px-8 py-2.5 rounded-full font-black text-lg ${color} bg-opacity-10 bg-current border-2 border-current border-opacity-20`}>
          Xếp loại: {rank}
        </div>
      </motion.div>

      {/* Weekly Summary */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800 mx-2">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Tuần này</h3>
          <span className={`text-xs font-black px-3 py-1 rounded-full ${weeklyRank.color} bg-opacity-10 bg-current`}>
            {weeklyRank.rank}
          </span>
        </div>
        <div className="flex items-end gap-2">
          <span className={`text-4xl font-black ${weeklyRank.color}`}>{weeklyScore}</span>
          <span className="text-slate-400 text-xs font-bold mb-1.5 uppercase tracking-wider">Điểm tích lũy</span>
        </div>
        <div className="mt-4 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(0, (weeklyScore / 35) * 100))}%` }}
            className={`h-full ${weeklyRank.color.replace('text-', 'bg-')}`}
          />
        </div>
        <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-tighter">
          {weeklyScore >= 35 ? 'Bé đã đạt mức Xuất sắc!' : `Cần thêm ${35 - weeklyScore} điểm để đạt Xuất sắc`}
        </p>
      </div>

      {/* AI Storytelling Button */}
      <div className="mx-2">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerateStory}
          disabled={isGeneratingStory}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-5 rounded-[32px] shadow-lg shadow-emerald-100 dark:shadow-none flex items-center justify-between group overflow-hidden relative"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-white/10 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="bg-white/20 p-3 rounded-2xl">
              {isGeneratingStory ? <Loader2 size={24} className="animate-spin" /> : <BookOpen size={24} />}
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg">Truyện về con</h3>
              <p className="text-xs text-emerald-100">AI kể chuyện dựa trên việc tốt của con</p>
            </div>
          </div>
          <Volume2 size={24} className="text-emerald-200 relative z-10" />
        </motion.button>

        <AnimatePresence>
          {story && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-4 bg-white dark:bg-slate-900 rounded-[32px] border-2 border-emerald-100 dark:border-emerald-900/30 p-8 shadow-sm relative"
            >
              <div className="absolute -top-3 -right-3 bg-emerald-500 text-white p-2 rounded-full shadow-lg">
                <Sparkles size={16} />
              </div>
              <h4 className="font-serif italic text-emerald-700 dark:text-emerald-400 text-xl mb-4 text-center">Câu chuyện của {settings.childName}</h4>
              <div className="font-serif text-slate-600 dark:text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">
                {story}
              </div>
              <div className="mt-6 flex justify-center">
                <button 
                  onClick={() => setStory(null)}
                  className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-emerald-600 transition-colors"
                >
                  Đóng truyện
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-[24px] border border-emerald-100 dark:border-emerald-900/30 text-center"
        >
          <div className="text-2xl mb-1">🌟</div>
          <div className="text-xl font-black text-emerald-700 dark:text-emerald-400">{stats.goodDays}</div>
          <div className="text-[10px] font-bold text-emerald-600/70 dark:text-emerald-500/70 uppercase tracking-tighter">Ngày tốt</div>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-rose-50 dark:bg-rose-900/20 p-4 rounded-[24px] border border-rose-100 dark:border-rose-900/30 text-center"
        >
          <div className="text-2xl mb-1">☁️</div>
          <div className="text-xl font-black text-rose-700 dark:text-rose-400">{stats.badDays}</div>
          <div className="text-[10px] font-bold text-rose-600/70 dark:text-rose-500/70 uppercase tracking-tighter">Cần cố gắng</div>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-50 dark:bg-slate-800 p-4 rounded-[24px] border border-slate-100 dark:border-slate-700 text-center"
        >
          <div className="text-2xl mb-1">⚖️</div>
          <div className="text-xl font-black text-slate-700 dark:text-slate-300">{stats.neutralDays}</div>
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Bình thường</div>
        </motion.div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-7 gap-2 mb-4">
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => (
            <div key={d} className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: (monthStart.getDay() + 6) % 7 }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          
          {calendarData.map(({ day, status }) => (
            <motion.div
              key={day.toString()}
              whileTap={!isFuture(day) ? { scale: 0.9 } : {}}
              className={clsx(
                "aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all border-2",
                isToday(day) ? "border-indigo-500 shadow-lg shadow-indigo-100 dark:shadow-none" : "border-transparent",
                isFuture(day) ? "opacity-20" : "opacity-100",
                status === 'good' ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400" :
                status === 'bad' ? "bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400" :
                status === 'neutral' ? "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300" :
                "bg-slate-50/50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-600"
              )}
            >
              <span className="text-sm font-black">{format(day, 'd')}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Suggestion Card */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={`p-6 rounded-[32px] border flex gap-5 items-start ${suggestion.bg} border-transparent shadow-sm`}
      >
        <div className={`p-3 rounded-2xl bg-white dark:bg-slate-800 shadow-sm ${suggestion.color}`}>
          <SuggestionIcon size={28} />
        </div>
        <div>
          <h3 className={`font-black text-xs uppercase mb-1 tracking-widest ${suggestion.color}`}>Gợi ý cho phụ huynh</h3>
          <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed font-medium">
            {suggestion.text}
          </p>
        </div>
      </motion.div>

      {/* Actions */}
      <motion.button 
        whileTap={{ scale: 0.98 }}
        onClick={handleExport}
        className="w-full bg-slate-900 dark:bg-indigo-600 text-white font-black py-5 rounded-[32px] shadow-xl shadow-slate-200 dark:shadow-none flex items-center justify-center gap-3 transition-all"
      >
        <Download size={24} />
        Xuất Báo Cáo (CSV)
      </motion.button>
    </div>
  );
};

export default Report;
