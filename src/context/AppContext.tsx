import React, { createContext, useContext, useState, useEffect } from 'react';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';

// Types
export type DeedType = 'good' | 'bad';
export type DeedLevel = 'Tốt' | 'Rất tốt' | 'Xuất sắc' | 'Chưa tốt' | 'Xấu' | 'Rất xấu';
export type UserRole = 'parent' | 'child';

export interface Behavior {
  id: string;
  title: string;
  category: string;
  level: DeedLevel;
  defaultPoints: number;
  type: DeedType;
}

export interface Deed {
  id: string;
  type: DeedType;
  title: string;
  category: string;
  level: DeedLevel;
  description?: string;
  points: number;
  timestamp: number;
}

export interface Settings {
  behaviors: Behavior[];
  pin: string | null;
  childName: string;
}

interface AppContextType {
  deeds: Deed[];
  settings: Settings;
  userRole: UserRole;
  addDeed: (deed: Omit<Deed, 'id'>) => void;
  removeDeed: (id: string) => void;
  addBehavior: (behavior: Omit<Behavior, 'id'>) => void;
  updateSettings: (newSettings: Partial<Settings>) => void;
  getMonthlyScore: (date: Date) => number;
  getMonthlyRank: (score: number) => { rank: string; color: string; emoji: string };
  getWeeklyRank: (score: number) => { rank: string; color: string; emoji: string };
  getWeeklyScore: (date: Date) => number;
  resetData: () => void;
  login: (pin: string) => Promise<boolean>;
  logout: () => void;
  setRole: (role: UserRole) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const defaultBehaviors: Behavior[] = [
  // Good Deeds
  // A. Tự giác - Kỷ luật
  { id: 'g1', type: 'good', category: 'Tự giác - Kỷ luật', title: 'Dậy đúng giờ', level: 'Tốt', defaultPoints: 1 },
  { id: 'g2', type: 'good', category: 'Tự giác - Kỷ luật', title: 'Tự gấp chăn, dọn giường', level: 'Tốt', defaultPoints: 1 },
  { id: 'g3', type: 'good', category: 'Tự giác - Kỷ luật', title: 'Tự chuẩn bị đồ đi học', level: 'Rất tốt', defaultPoints: 2 },
  { id: 'g4', type: 'good', category: 'Tự giác - Kỷ luật', title: 'Không cần nhắc vẫn hoàn thành việc', level: 'Xuất sắc', defaultPoints: 3 },
  
  // B. Học tập
  { id: 'g5', type: 'good', category: 'Học tập', title: 'Làm xong bài tập', level: 'Tốt', defaultPoints: 1 },
  { id: 'g6', type: 'good', category: 'Học tập', title: 'Làm bài cẩn thận', level: 'Rất tốt', defaultPoints: 2 },
  { id: 'g7', type: 'good', category: 'Học tập', title: 'Tự học thêm', level: 'Xuất sắc', defaultPoints: 3 },
  { id: 'g8', type: 'good', category: 'Học tập', title: 'Được điểm tốt ở trường', level: 'Xuất sắc', defaultPoints: 4 },

  // C. Lễ phép - Ứng xử
  { id: 'g9', type: 'good', category: 'Lễ phép - Ứng xử', title: 'Chào hỏi người lớn', level: 'Tốt', defaultPoints: 1 },
  { id: 'g10', type: 'good', category: 'Lễ phép - Ứng xử', title: 'Biết xin lỗi khi làm sai', level: 'Rất tốt', defaultPoints: 2 },
  { id: 'g11', type: 'good', category: 'Lễ phép - Ứng xử', title: 'Bình tĩnh khi bị nhắc nhở', level: 'Xuất sắc', defaultPoints: 3 },

  // D. Giúp đỡ - Chia sẻ
  { id: 'g12', type: 'good', category: 'Giúp đỡ - Chia sẻ', title: 'Giúp việc nhà khi được nhờ', level: 'Rất tốt', defaultPoints: 2 },
  { id: 'g13', type: 'good', category: 'Giúp đỡ - Chia sẻ', title: 'Chủ động giúp người lớn', level: 'Xuất sắc', defaultPoints: 3 },
  { id: 'g14', type: 'good', category: 'Giúp đỡ - Chia sẻ', title: 'Nhường nhịn, chia sẻ với bạn', level: 'Rất tốt', defaultPoints: 2 },

  // E. Sinh hoạt - Nếp sống
  { id: 'g15', type: 'good', category: 'Sinh hoạt - Nếp sống', title: 'Ăn uống gọn gàng', level: 'Tốt', defaultPoints: 1 },
  { id: 'g16', type: 'good', category: 'Sinh hoạt - Nếp sống', title: 'Tự dọn đồ chơi', level: 'Tốt', defaultPoints: 1 },
  { id: 'g17', type: 'good', category: 'Sinh hoạt - Nếp sống', title: 'Giữ gìn đồ dùng cá nhân', level: 'Rất tốt', defaultPoints: 2 },

  // Bad Deeds
  // A. Thái độ - Lời nói
  { id: 'b1', type: 'bad', category: 'Thái độ - Lời nói', title: 'Nói trống không', level: 'Chưa tốt', defaultPoints: 1 },
  { id: 'b2', type: 'bad', category: 'Thái độ - Lời nói', title: 'Cãi lời người lớn', level: 'Xấu', defaultPoints: 3 },
  { id: 'b3', type: 'bad', category: 'Thái độ - Lời nói', title: 'La hét, cáu gắt', level: 'Xấu', defaultPoints: 2 },

  // B. Học tập
  { id: 'b4', type: 'bad', category: 'Học tập', title: 'Làm bài đối phó', level: 'Chưa tốt', defaultPoints: 2 },
  { id: 'b5', type: 'bad', category: 'Học tập', title: 'Không làm bài tập', level: 'Xấu', defaultPoints: 3 },
  { id: 'b6', type: 'bad', category: 'Học tập', title: 'Nói dối về việc học', level: 'Rất xấu', defaultPoints: 5 },

  // C. Sinh hoạt - Kỷ luật
  { id: 'b7', type: 'bad', category: 'Sinh hoạt - Kỷ luật', title: 'Xem TV / điện thoại quá giờ', level: 'Chưa tốt', defaultPoints: 2 },
  { id: 'b8', type: 'bad', category: 'Sinh hoạt - Kỷ luật', title: 'Đi ngủ trễ', level: 'Chưa tốt', defaultPoints: 1 },
  { id: 'b9', type: 'bad', category: 'Sinh hoạt - Kỷ luật', title: 'Bày bừa không dọn', level: 'Chưa tốt', defaultPoints: 2 },

  // D. Hành vi nghiêm trọng
  { id: 'b10', type: 'bad', category: 'Hành vi nghiêm trọng', title: 'Nói dối nhiều lần', level: 'Rất xấu', defaultPoints: 5 },
  { id: 'b11', type: 'bad', category: 'Hành vi nghiêm trọng', title: 'Đánh bạn, gây gổ', level: 'Rất xấu', defaultPoints: 5 },
  { id: 'b12', type: 'bad', category: 'Hành vi nghiêm trọng', title: 'Cố tình làm hỏng đồ', level: 'Rất xấu', defaultPoints: 4 },
];

const defaultSettings: Settings = {
  behaviors: defaultBehaviors,
  pin: null,
  childName: 'Bé Yêu',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [deeds, setDeeds] = useState<Deed[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [userRole, setUserRole] = useState<UserRole>(() => {
    return (localStorage.getItem('userRole') as UserRole) || 'child';
  });
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });
  const [isLoading, setIsLoading] = useState(true);

  // Helper for API headers
  const getHeaders = () => ({
    'Content-Type': 'application/json',
    'x-user-role': userRole,
  });

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deedsRes, settingsRes] = await Promise.all([
          fetch('/api/deeds'),
          fetch('/api/settings')
        ]);
        
        if (deedsRes.ok) {
          const deedsData = await deedsRes.json();
          setDeeds(deedsData);
        }
        
        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          setSettings(settingsData);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem('userRole', userRole);
  }, [userRole]);

  useEffect(() => {
    localStorage.setItem('darkMode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const login = async (pin: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) {
        setUserRole('parent');
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const logout = () => {
    setUserRole('child');
  };

  const setRole = (role: UserRole) => {
    setUserRole(role);
  };

  const addDeed = async (deed: Omit<Deed, 'id'>) => {
    if (userRole !== 'parent') return;
    const newDeed = { ...deed, id: crypto.randomUUID() };
    
    // Optimistic update
    setDeeds((prev) => [newDeed, ...prev]);

    try {
      await fetch('/api/deeds', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newDeed),
      });
    } catch (error) {
      console.error('Failed to save deed:', error);
    }
  };

  const removeDeed = async (id: string) => {
    if (userRole !== 'parent') return;
    setDeeds((prev) => prev.filter((d) => d.id !== id));
    try {
      await fetch(`/api/deeds/${id}`, { 
        method: 'DELETE',
        headers: getHeaders(),
      });
    } catch (error) {
      console.error('Failed to delete deed:', error);
    }
  };

  const addBehavior = async (behavior: Omit<Behavior, 'id'>) => {
    if (userRole !== 'parent') return;
    const newBehavior = { ...behavior, id: crypto.randomUUID() };
    const newSettings = {
      ...settings,
      behaviors: [...settings.behaviors, newBehavior]
    };
    
    setSettings(newSettings);
    
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newSettings),
      });
    } catch (error) {
      console.error('Failed to save behavior:', error);
    }
  };

  const updateSettings = async (newSettingsPartial: Partial<Settings>) => {
    if (userRole !== 'parent') return;
    const newSettings = { ...settings, ...newSettingsPartial };
    setSettings(newSettings);

    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newSettingsPartial),
      });
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  const getMonthlyScore = (date: Date) => {
    const start = startOfMonth(date).getTime();
    const end = endOfMonth(date).getTime();
    
    return deeds
      .filter((d) => d.timestamp >= start && d.timestamp <= end)
      .reduce((acc, curr) => {
        return curr.type === 'good' ? acc + curr.points : acc - curr.points;
      }, 0);
  };

  const getWeeklyScore = (date: Date) => {
    const start = startOfWeek(date, { weekStartsOn: 1 }).getTime();
    const end = endOfWeek(date, { weekStartsOn: 1 }).getTime();
    
    return deeds
      .filter((d) => d.timestamp >= start && d.timestamp <= end)
      .reduce((acc, curr) => {
        return curr.type === 'good' ? acc + curr.points : acc - curr.points;
      }, 0);
  };

  const getRank = (score: number, type: 'week' | 'month') => {
    const thresholds = type === 'week' 
      ? { excellent: 35, veryGood: 20, good: 10, normal: 0 }
      : { excellent: 140, veryGood: 80, good: 40, normal: 0 };

    if (score >= thresholds.excellent) return { rank: 'Xuất sắc', color: 'text-purple-600', emoji: '🏆' };
    if (score >= thresholds.veryGood) return { rank: 'Rất tốt', color: 'text-indigo-600', emoji: '🌟' };
    if (score >= thresholds.good) return { rank: 'Tốt', color: 'text-emerald-600', emoji: '👍' };
    if (score >= thresholds.normal) return { rank: 'Bình thường', color: 'text-blue-600', emoji: '⚖️' };
    return { rank: 'Cần cố gắng', color: 'text-rose-600', emoji: '💪' };
  };

  const getMonthlyRank = (score: number) => getRank(score, 'month');
  const getWeeklyRank = (score: number) => getRank(score, 'week');

  const resetData = async () => {
    if (userRole !== 'parent') return;
    if (confirm('Bạn có chắc chắn muốn xoá toàn bộ dữ liệu không?')) {
      setDeeds([]);
      setSettings(defaultSettings);
      
      try {
        await Promise.all([
          fetch('/api/deeds', { 
            method: 'DELETE',
            headers: getHeaders(),
          }),
          fetch('/api/settings', {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(defaultSettings),
          })
        ]);
      } catch (error) {
        console.error('Failed to reset data:', error);
      }
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-400">Đang tải dữ liệu...</div>;
  }

  return (
    <AppContext.Provider
      value={{
        deeds,
        settings,
        userRole,
        addDeed,
        removeDeed,
        addBehavior,
        updateSettings,
        getMonthlyScore,
        getWeeklyScore,
        getMonthlyRank,
        getWeeklyRank,
        resetData,
        login,
        logout,
        setRole,
        darkMode,
        toggleDarkMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
