import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  format, startOfDay, endOfDay, startOfWeek, endOfWeek, 
  startOfMonth, endOfMonth, eachDayOfInterval, isSameDay,
  addDays, subDays, addWeeks, subWeeks, addMonths, subMonths,
  setMonth, setYear, getYear, getMonth
} from 'date-fns';
import { vi } from 'date-fns/locale';
import { clsx } from 'clsx';
import { ChevronLeft, ChevronRight, Calendar, Sparkles, BrainCircuit, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getBehaviorInsights } from '../services/aiService';

type Period = 'day' | 'week' | 'month';

const Stats = () => {
  const { deeds, darkMode, getWeeklyRank, getMonthlyRank, settings } = useApp();
  const [period, setPeriod] = useState<Period>('week');
  const [date, setDate] = useState(new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [aiInsights, setAiInsights] = useState<{ analysis: string, tips: string[] } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleGetInsights = async () => {
    setIsAnalyzing(true);
    try {
      const insights = await getBehaviorInsights(deeds, settings.childName);
      setAiInsights(insights);
    } catch (error) {
      console.error('AI Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToday = () => setDate(new Date());

  // Navigation functions
  const handlePrev = () => {
    if (period === 'day') setDate(subDays(date, 1));
    else if (period === 'week') setDate(subWeeks(date, 1));
    else setDate(subMonths(date, 1));
  };

  const handleNext = () => {
    if (period === 'day') setDate(addDays(date, 1));
    else if (period === 'week') setDate(addWeeks(date, 1));
    else setDate(addMonths(date, 1));
  };

  // Filter deeds based on period
  const filteredDeeds = useMemo(() => {
    let start: number, end: number;
    
    if (period === 'day') {
      start = startOfDay(date).getTime();
      end = endOfDay(date).getTime();
    } else if (period === 'week') {
      start = startOfWeek(date, { weekStartsOn: 1 }).getTime();
      end = endOfWeek(date, { weekStartsOn: 1 }).getTime();
    } else {
      start = startOfMonth(date).getTime();
      end = endOfMonth(date).getTime();
    }

    return deeds.filter(d => d.timestamp >= start && d.timestamp <= end).sort((a, b) => b.timestamp - a.timestamp);
  }, [deeds, period, date]);

  // Calculate total score for the period
  const totalScore = useMemo(() => {
    return filteredDeeds.reduce((acc, curr) => {
      return curr.type === 'good' ? acc + curr.points : acc - curr.points;
    }, 0);
  }, [filteredDeeds]);

  const currentRank = useMemo(() => {
    if (period === 'day') return null;
    return period === 'week' ? getWeeklyRank(totalScore) : getMonthlyRank(totalScore);
  }, [period, totalScore, getWeeklyRank, getMonthlyRank]);

  // Data for Pie Chart
  const pieData = useMemo(() => {
    const good = filteredDeeds.filter(d => d.type === 'good').length;
    const bad = filteredDeeds.filter(d => d.type === 'bad').length;
    return [
      { name: 'Việc Tốt', value: good },
      { name: 'Chưa Tốt', value: bad },
    ];
  }, [filteredDeeds]);

  // Data for Bar Chart (Daily Points)
  const barData = useMemo(() => {
    if (period === 'day') return [];

    let start = period === 'week' ? startOfWeek(date, { weekStartsOn: 1 }) : startOfMonth(date);
    let end = period === 'week' ? endOfWeek(date, { weekStartsOn: 1 }) : endOfMonth(date);
    
    const days = eachDayOfInterval({ start, end });

    return days.map(day => {
      const dayDeeds = deeds.filter(d => isSameDay(d.timestamp, day));
      const points = dayDeeds.reduce((acc, curr) => {
        return curr.type === 'good' ? acc + curr.points : acc - curr.points;
      }, 0);
      return {
        name: format(day, 'dd/MM'),
        points: points,
      };
    });
  }, [deeds, period, date]);

  const COLORS = ['#10b981', '#f43f5e']; // Emerald-500, Rose-500

  const currentLabel = useMemo(() => {
    if (period === 'day') return format(date, "dd 'thg' MM, yyyy", { locale: vi });
    if (period === 'week') {
      const start = startOfWeek(date, { weekStartsOn: 1 });
      const end = endOfWeek(date, { weekStartsOn: 1 });
      return `${format(start, 'dd/MM')} - ${format(end, 'dd/MM')}`;
    }
    return format(date, "'Tháng' MM, yyyy", { locale: vi });
  }, [date, period]);

  const years = Array.from({ length: 5 }, (_, i) => getYear(new Date()) - 2 + i);
  const months = Array.from({ length: 12 }, (_, i) => i);

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between px-2 mt-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Thống kê</h1>
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={handleToday}
          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-colors"
        >
          Hôm nay
        </motion.button>
      </div>

      {/* Period Selector */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl mx-2">
        {(['day', 'week', 'month'] as Period[]).map((p) => (
          <button
            key={p}
            onClick={() => {
              setPeriod(p);
              setShowMonthPicker(false);
            }}
            className={clsx(
              "flex-1 py-2.5 text-sm font-bold rounded-xl transition-all",
              period === p ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            {p === 'day' ? 'Ngày' : p === 'week' ? 'Tuần' : 'Tháng'}
          </button>
        ))}
      </div>

      {/* Date Navigation */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800 mx-2 flex items-center justify-between relative">
        <motion.button 
          whileTap={{ scale: 0.8 }}
          onClick={handlePrev}
          className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-2xl transition-all"
        >
          <ChevronLeft size={24} />
        </motion.button>
        
        <button 
          onClick={() => period === 'month' && setShowMonthPicker(!showMonthPicker)}
          className={clsx(
            "flex items-center gap-2 font-black text-slate-700 dark:text-slate-200",
            period === 'month' && "hover:text-indigo-600 transition-colors"
          )}
        >
          {currentLabel}
          {period === 'month' && <Calendar size={18} className="text-slate-400" />}
        </button>

        <motion.button 
          whileTap={{ scale: 0.8 }}
          onClick={handleNext}
          className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-2xl transition-all"
        >
          <ChevronRight size={24} />
        </motion.button>

        {/* Month/Year Picker Dropdown */}
        <AnimatePresence>
          {showMonthPicker && period === 'month' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-slate-100 dark:border-slate-800 p-6 z-50"
            >
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Tháng</p>
                  <div className="grid grid-cols-3 gap-2">
                    {months.map(m => (
                      <button
                        key={m}
                        onClick={() => {
                          setDate(setMonth(date, m));
                          setShowMonthPicker(false);
                        }}
                        className={clsx(
                          "py-2 text-xs rounded-xl font-bold transition-colors",
                          getMonth(date) === m ? "bg-indigo-600 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                        )}
                      >
                        {m + 1}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Năm</p>
                  <div className="grid grid-cols-1 gap-2">
                    {years.map(y => (
                      <button
                        key={y}
                        onClick={() => {
                          setDate(setYear(date, y));
                          setShowMonthPicker(false);
                        }}
                        className={clsx(
                          "py-2 text-xs rounded-xl font-bold transition-colors",
                          getYear(date) === y ? "bg-indigo-600 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                        )}
                      >
                        {y}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Insights Button */}
      <div className="mx-2">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleGetInsights}
          disabled={isAnalyzing}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-5 rounded-[32px] shadow-lg shadow-indigo-200 dark:shadow-none flex items-center justify-between group overflow-hidden relative"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-white/10 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="bg-white/20 p-3 rounded-2xl">
              {isAnalyzing ? <Loader2 size={24} className="animate-spin" /> : <BrainCircuit size={24} />}
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg">Phân tích AI</h3>
              <p className="text-xs text-indigo-100">Thấu hiểu hành vi của bé qua AI</p>
            </div>
          </div>
          <Sparkles size={24} className="text-indigo-200 relative z-10" />
        </motion.button>

        <AnimatePresence>
          {aiInsights && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 20, height: 0 }}
              className="mt-4 bg-white dark:bg-slate-900 rounded-[32px] border border-indigo-100 dark:border-indigo-900/30 p-6 shadow-sm overflow-hidden"
            >
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={18} className="text-indigo-500" />
                <h4 className="font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest text-xs">Kết quả phân tích</h4>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6 italic">
                "{aiInsights.analysis}"
              </p>
              <div className="space-y-3">
                <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lời khuyên cho ba mẹ:</h5>
                {aiInsights.tips.map((tip, idx) => (
                  <div key={idx} className="flex gap-3 items-start bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-2xl">
                    <div className="w-5 h-5 bg-indigo-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-normal">{tip}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Charts */}
      {filteredDeeds.length > 0 ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Rank Card */}
          {currentRank && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800 mx-2 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-4xl">{currentRank.emoji}</div>
                <div>
                  <h3 className={`text-xl font-black ${currentRank.color}`}>{currentRank.rank}</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Xếp loại hiện tại</p>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-black ${currentRank.color}`}>{totalScore}</div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Tổng điểm</p>
              </div>
            </div>
          )}

          {/* Pie Chart */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800 mx-2">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Tỷ lệ hành vi</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                      backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                      color: darkMode ? '#f1f5f9' : '#1e293b'
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart (Only for Week/Month) */}
          {period !== 'day' && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800 mx-2">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Biểu đồ điểm số</h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <XAxis 
                      dataKey="name" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: darkMode ? '#94a3b8' : '#64748b', fontWeight: 600 }}
                    />
                    <YAxis 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: darkMode ? '#94a3b8' : '#64748b', fontWeight: 600 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                        backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                        color: darkMode ? '#f1f5f9' : '#1e293b'
                      }}
                      cursor={{ fill: darkMode ? '#334155' : '#f1f5f9', radius: 8 }}
                    />
                    <Bar dataKey="points" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="text-center py-16 text-slate-400 font-medium">
          Chưa có dữ liệu cho thời gian này.
        </div>
      )}

      {/* History List */}
      <div className="space-y-4 px-2">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Lịch sử chi tiết</h3>
        <div className="space-y-3">
          {filteredDeeds.map((deed) => (
            <motion.div 
              key={deed.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm ${
                  deed.type === 'good' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'
                }`}>
                  {deed.type === 'good' ? '👍' : '👎'}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">{deed.title}</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                    {format(new Date(deed.timestamp), "HH:mm, dd 'thg' MM", { locale: vi })}
                  </p>
                </div>
              </div>
              <span className={`font-black text-xl ${
                deed.type === 'good' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}>
                {deed.type === 'good' ? '+' : '-'}{deed.points}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Stats;
