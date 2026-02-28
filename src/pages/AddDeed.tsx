import React, { useState, useMemo } from 'react';
import { useApp, DeedType, Behavior } from '../context/AppContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Minus, Plus, ChevronRight, Star, AlertTriangle, Heart, BookOpen, Clock, Smile, Mic, Camera, Loader2, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { processVoiceInput, analyzeDeedImage } from '../services/aiService';

interface AddDeedProps {
  type: DeedType;
  onSuccess?: () => void;
  onCancel?: () => void;
  isEmbedded?: boolean;
}

export const AddDeedForm: React.FC<AddDeedProps> = ({ type, onSuccess, onCancel, isEmbedded }) => {
  const { settings, addDeed, addBehavior, userRole } = useApp();
  const navigate = useNavigate();

  if (userRole !== 'parent') {
    return <Navigate to="/" replace />;
  }
  
  const isGood = type === 'good';
  const title = isGood ? 'Thêm Việc Tốt' : 'Thêm Việc Chưa Tốt';

  // Wizard State
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedBehavior, setSelectedBehavior] = useState<Behavior | null>(null);

  // Form State
  const [customTitle, setCustomTitle] = useState('');
  const [description, setDescription] = useState('');
  const [points, setPoints] = useState<number>(1);
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
  const [saveCustomBehavior, setSaveCustomBehavior] = useState(false);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) {
      alert('Trình duyệt của bạn không hỗ trợ nhận diện giọng nói.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'vi-VN';
    recognition.start();
    setIsListening(true);

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      setIsAiProcessing(true);
      try {
        const result = await processVoiceInput(transcript, settings.behaviors);
        applyAiResult(result);
      } catch (error) {
        console.error('Voice processing failed:', error);
      } finally {
        setIsAiProcessing(false);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      alert('Có lỗi xảy ra khi nhận diện giọng nói.');
    };
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAiProcessing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const result = await analyzeDeedImage(base64);
        applyAiResult(result);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Image analysis failed:', error);
    } finally {
      setIsAiProcessing(false);
    }
  };

  const applyAiResult = (result: any) => {
    if (result.title) setCustomTitle(result.title);
    if (result.points) setPoints(result.points);
    if (result.description) setDescription(result.description);
    setStep(3);
  };

  // Filter behaviors by type
  const availableBehaviors = useMemo(() => {
    return settings.behaviors.filter(b => b.type === type);
  }, [settings.behaviors, type]);

  // Get unique categories
  const categories = useMemo(() => {
    return Array.from(new Set(availableBehaviors.map(b => b.category)));
  }, [availableBehaviors]);

  // Get behaviors for selected category
  const categoryBehaviors = useMemo(() => {
    if (!selectedCategory) return [];
    return availableBehaviors.filter(b => b.category === selectedCategory);
  }, [availableBehaviors, selectedCategory]);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setStep(2);
  };

  const handleBehaviorSelect = (behavior: Behavior) => {
    setSelectedBehavior(behavior);
    setPoints(behavior.defaultPoints);
    setCustomTitle(behavior.title);
    setStep(3);
  };

  const handleCustomBehavior = () => {
    setSelectedBehavior(null);
    setCustomTitle('');
    setPoints(1);
    setStep(3);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalTitle = customTitle || selectedBehavior?.title || 'Hành vi khác';
    const finalCategory = selectedCategory || 'Khác';
    const finalLevel = selectedBehavior?.level || (isGood ? 'Tốt' : 'Chưa tốt');

    addDeed({
      type,
      title: finalTitle,
      category: finalCategory,
      level: finalLevel,
      description,
      points: Number(points),
      timestamp: new Date(date).getTime(),
    });

    if (saveCustomBehavior && !selectedBehavior && customTitle) {
      addBehavior({
        title: finalTitle,
        category: finalCategory,
        level: finalLevel,
        defaultPoints: Number(points),
        type,
      });
    }

    if (onSuccess) onSuccess();
    else navigate('/');
  };

  const getCategoryIcon = (category: string) => {
    if (category.includes('Học tập')) return <BookOpen size={24} />;
    if (category.includes('Lễ phép') || category.includes('Thái độ')) return <Smile size={24} />;
    if (category.includes('Giúp đỡ') || category.includes('Chia sẻ')) return <Heart size={24} />;
    if (category.includes('Sinh hoạt') || category.includes('Tự giác')) return <Clock size={24} />;
    if (category.includes('Nghiêm trọng')) return <AlertTriangle size={24} />;
    return <Star size={24} />;
  };

  const renderStep1 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
      {/* AI Quick Actions */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          onClick={handleVoiceInput}
          disabled={isAiProcessing || isListening}
          className="flex flex-col items-center justify-center bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-100 dark:border-indigo-900/30 rounded-3xl p-4 transition-all active:scale-95"
        >
          <div className={clsx("w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-2 shadow-lg", isListening ? "bg-rose-500 animate-pulse" : "bg-indigo-600")}>
            {isAiProcessing ? <Loader2 size={24} className="animate-spin" /> : <Mic size={24} />}
          </div>
          <span className="text-xs font-bold text-indigo-800 dark:text-indigo-400">Giọng nói AI</span>
        </button>

        <label className="flex flex-col items-center justify-center bg-purple-50 dark:bg-purple-900/20 border-2 border-purple-100 dark:border-purple-900/30 rounded-3xl p-4 transition-all active:scale-95 cursor-pointer">
          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isAiProcessing} />
          <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center text-white mb-2 shadow-lg">
            {isAiProcessing ? <Loader2 size={24} className="animate-spin" /> : <Camera size={24} />}
          </div>
          <span className="text-xs font-bold text-purple-800 dark:text-purple-400">Quét ảnh AI</span>
        </label>
      </div>

      <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200 mb-2">Bước 1: Chọn nhóm hành vi</h2>
      <div className="grid grid-cols-1 gap-3">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => handleCategorySelect(category)}
            className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-95 text-left"
          >
            <div className={clsx("p-3 rounded-full shrink-0", isGood ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600")}>
              {getCategoryIcon(category)}
            </div>
            <span className="font-semibold text-slate-700 dark:text-slate-200 text-lg">{category}</span>
            <ChevronRight className="ml-auto text-slate-300 dark:text-slate-600" />
          </button>
        ))}
        <button
          onClick={() => handleCategorySelect('Khác')}
          className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-95 text-left"
        >
          <div className="p-3 rounded-full shrink-0 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
            <Star size={24} />
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-200 text-lg">Khác</span>
          <ChevronRight className="ml-auto text-slate-300 dark:text-slate-600" />
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-2 mb-2">
        <button onClick={() => setStep(1)} className="p-1 text-slate-400"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200">Bước 2: Chọn hành vi cụ thể</h2>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {categoryBehaviors.map((behavior) => (
          <button
            key={behavior.id}
            onClick={() => handleBehaviorSelect(behavior)}
            className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col items-start gap-1 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-95 text-left relative overflow-hidden"
          >
            <div className={clsx("absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-xs font-bold text-white", isGood ? "bg-emerald-500" : "bg-rose-500")}>
              {isGood ? '+' : '-'}{behavior.defaultPoints}
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-100 text-lg pr-8">{behavior.title}</span>
            <span className={clsx("text-xs font-medium px-2 py-0.5 rounded-md", isGood ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" : "bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400")}>
              {behavior.level}
            </span>
          </button>
        ))}
        <button
          onClick={handleCustomBehavior}
          className="bg-white dark:bg-slate-800 p-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-95 text-slate-500 dark:text-slate-400 font-medium"
        >
          <Plus size={20} />
          Nhập hành vi khác...
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-2 mb-2">
        <button onClick={() => setStep(2)} className="p-1 text-slate-400"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200">Bước 3: Xác nhận thông tin</h2>
      </div>
      
      {/* Summary Card */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-start justify-between mb-2">
          <div className="w-full">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{selectedCategory}</span>
            {selectedBehavior ? (
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{selectedBehavior.title}</h3>
            ) : (
              <input
                type="text"
                placeholder="Nhập tên hành vi..."
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full text-xl font-bold text-slate-800 dark:text-slate-100 border-b-2 border-slate-200 dark:border-slate-700 focus:border-indigo-500 outline-none bg-transparent placeholder:font-normal"
                required
                autoFocus
              />
            )}
          </div>
          {selectedBehavior && (
            <span className={clsx("text-xs font-bold px-2 py-1 rounded-lg shrink-0", isGood ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400" : "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400")}>
              {selectedBehavior.level}
            </span>
          )}
        </div>
      </div>

      {/* Date Picker */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <label className="block text-sm font-medium text-slate-500 mb-2 flex items-center gap-2">
          <Calendar size={16} /> Thời gian
        </label>
        <input
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-700 dark:text-slate-200"
        />
      </div>

      {/* Description */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
        <label className="block text-sm font-medium text-slate-500 mb-2">Ghi chú thêm (tùy chọn)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Chi tiết sự việc..."
          className="w-full p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 h-24 resize-none text-slate-700 dark:text-slate-200"
        />
      </div>

      {/* Points */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <label className="font-medium text-slate-700 dark:text-slate-200">Điểm số ({isGood ? '+' : '-'})</label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPoints(Math.max(1, points - 1))}
            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            <Minus size={20} />
          </button>
          <span className={clsx(
            "text-2xl font-bold w-12 text-center",
            isGood ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
          )}>
            {points}
          </span>
          <button
            type="button"
            onClick={() => setPoints(points + 1)}
            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      {/* Save Custom Behavior Option */}
      {!selectedBehavior && customTitle && (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
          <input
            type="checkbox"
            id="saveBehavior"
            checked={saveCustomBehavior}
            onChange={(e) => setSaveCustomBehavior(e.target.checked)}
            className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label htmlFor="saveBehavior" className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Lưu hành vi này vào danh sách để dùng lại
          </label>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        className={clsx(
          "w-full py-4 rounded-2xl font-bold text-white text-lg shadow-lg transition-transform active:scale-95",
          isGood 
            ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200" 
            : "bg-rose-500 hover:bg-rose-600 shadow-rose-200"
        )}
      >
        {isGood ? 'Lưu Việc Tốt' : 'Lưu Việc Chưa Tốt'}
      </button>
    </form>
  );

  if (isEmbedded) {
    return (
      <div className="pb-8">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Header */}
      <div className={clsx(
        "px-6 py-4 flex items-center justify-between text-white shadow-lg sticky top-0 z-10 pt-safe",
        isGood ? "bg-emerald-500" : "bg-rose-500"
      )}>
        <button 
          onClick={() => {
            if (step > 1) setStep(step - 1 as any);
            else navigate(-1);
          }} 
          className="p-2 hover:bg-white/20 rounded-full transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">{title}</h1>
        <div className="w-10"></div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-slate-900 px-6 py-2 flex gap-2">
        {[1, 2, 3].map(i => (
          <div 
            key={i} 
            className={clsx(
              "h-1.5 flex-1 rounded-full transition-colors",
              i <= step 
                ? (isGood ? "bg-emerald-500" : "bg-rose-500") 
                : "bg-slate-200 dark:bg-slate-700"
            )}
          />
        ))}
      </div>

      <div className="flex-1 p-6 overflow-y-auto pb-24">
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </div>
    </div>
  );
};

const AddDeed: React.FC<AddDeedProps> = (props) => {
  return <AddDeedForm {...props} />;
};

export default AddDeed;
