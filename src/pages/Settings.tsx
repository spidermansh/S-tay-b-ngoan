import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { User, Lock, Trash2, Edit2, ShieldCheck, AlertCircle, Smile, Check, Moon, Sun, X } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'motion/react';

const Settings = () => {
  const { settings, updateSettings, resetData, userRole, login, logout, darkMode, toggleDarkMode } = useApp();
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(settings.childName);
  const [showPinInput, setShowPinInput] = useState(false);
  const [pinInput, setPinInput] = useState('');

  const [isSettingPin, setIsSettingPin] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');
  const [isConfirmingDisable, setIsConfirmingDisable] = useState(false);

  const handleSaveName = () => {
    updateSettings({ childName: tempName });
    setIsEditingName(false);
  };

  const handleParentLogin = async () => {
    const success = await login(pinInput);
    if (success) {
      setShowPinInput(false);
      setPinInput('');
    } else {
      alert('Mã PIN không đúng');
      setPinInput('');
    }
  };

  const handleSetPin = () => {
    if (newPinInput.length === 4 && !isNaN(Number(newPinInput))) {
      updateSettings({ pin: newPinInput });
      setIsSettingPin(false);
      setNewPinInput('');
    } else {
      alert('Mã PIN không hợp lệ. Vui lòng nhập 4 chữ số.');
    }
  };

  const handleDisablePin = () => {
    updateSettings({ pin: null });
    setIsConfirmingDisable(false);
  };

  const togglePin = () => {
    if (userRole !== 'parent') return;
    if (settings.pin) {
      setIsConfirmingDisable(true);
    } else {
      setIsSettingPin(true);
    }
  };

  return (
    <div className="space-y-6 pb-24 px-4">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 px-2 mt-4">Cài Đặt</h1>

      {/* Role Switcher */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-2">Bạn là ai?</h3>
        <div className="grid grid-cols-2 gap-4">
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={logout}
            className={clsx(
              "p-5 rounded-3xl border-2 transition-all flex flex-col items-center gap-3",
              userRole === 'child' ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700 dark:text-indigo-400" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400"
            )}
          >
            <Smile size={32} />
            <span className="font-bold">Con yêu</span>
          </motion.button>
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={async () => {
              if (userRole === 'parent') return;
              if (!settings.pin) {
                await login('');
              } else {
                setShowPinInput(true);
              }
            }}
            className={clsx(
              "p-5 rounded-3xl border-2 transition-all flex flex-col items-center gap-3",
              userRole === 'parent' ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-700 dark:text-indigo-400" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400"
            )}
          >
            <ShieldCheck size={32} />
            <span className="font-bold">Ba / Mẹ</span>
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {showPinInput && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-5 rounded-[32px] border border-indigo-100 dark:border-indigo-900/30 space-y-4 mb-4">
              <p className="text-sm font-bold text-indigo-700 dark:text-indigo-400 text-center uppercase tracking-wider">Nhập mã PIN Ba/Mẹ</p>
              <input 
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                maxLength={4}
                className="w-full text-center text-3xl tracking-[1em] p-3 rounded-2xl border-2 border-indigo-200 dark:border-indigo-900/50 outline-none focus:border-indigo-500 bg-white dark:bg-slate-800 dark:text-white"
                autoFocus
              />
              <div className="flex gap-3">
                <button onClick={() => setShowPinInput(false)} className="flex-1 py-3 text-slate-500 dark:text-slate-400 font-bold">Hủy</button>
                <button onClick={handleParentLogin} className="flex-1 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none">Xác nhận</button>
              </div>
            </div>
          </motion.div>
        )}

        {isSettingPin && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-5 rounded-[32px] border border-emerald-100 dark:border-emerald-900/30 space-y-4 mb-4">
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 text-center uppercase tracking-wider">Đặt mã PIN mới (4 số)</p>
              <input 
                type="password"
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value)}
                maxLength={4}
                className="w-full text-center text-3xl tracking-[1em] p-3 rounded-2xl border-2 border-emerald-200 dark:border-emerald-900/50 outline-none focus:border-emerald-500 bg-white dark:bg-slate-800 dark:text-white"
                autoFocus
              />
              <div className="flex gap-3">
                <button onClick={() => setIsSettingPin(false)} className="flex-1 py-3 text-slate-500 dark:text-slate-400 font-bold">Hủy</button>
                <button onClick={handleSetPin} className="flex-1 py-3 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200 dark:shadow-none">Lưu PIN</button>
              </div>
            </div>
          </motion.div>
        )}

        {isConfirmingDisable && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-rose-50 dark:bg-rose-900/20 p-5 rounded-[32px] border border-rose-100 dark:border-rose-900/30 space-y-4 mb-4">
              <p className="text-sm font-bold text-rose-700 dark:text-rose-400 text-center">Bạn có muốn tắt bảo vệ bằng mã PIN không?</p>
              <div className="flex gap-3">
                <button onClick={() => setIsConfirmingDisable(false)} className="flex-1 py-3 text-slate-500 dark:text-slate-400 font-bold">Hủy</button>
                <button onClick={handleDisablePin} className="flex-1 py-3 bg-rose-600 text-white rounded-2xl font-bold shadow-lg shadow-rose-200 dark:shadow-none">Tắt PIN</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* General Settings */}
      <div className="bg-white dark:bg-slate-900 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest p-5 pb-2">Chung</h3>
        
        {/* Dark Mode Toggle */}
        <div className="p-5 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer" onClick={toggleDarkMode}>
          <div className="flex items-center gap-4">
            <div className={clsx("p-3 rounded-2xl", darkMode ? "bg-indigo-900/30 text-indigo-400" : "bg-orange-100 text-orange-600")}>
              {darkMode ? <Moon size={24} /> : <Sun size={24} />}
            </div>
            <div>
              <h3 className="font-bold text-slate-700 dark:text-slate-200">Chế độ tối</h3>
              <p className="text-xs text-slate-400">{darkMode ? 'Đang bật' : 'Đang tắt'}</p>
            </div>
          </div>
          <div className={clsx("w-12 h-7 rounded-full p-1 transition-colors", darkMode ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-700")}>
            <div className={clsx("w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform", darkMode ? "translate-x-5" : "")}></div>
          </div>
        </div>

        {/* Profile Section (Parent only) */}
        {userRole === 'parent' && (
          <div className="p-5 border-b border-slate-50 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-xl font-black shadow-sm">
                {settings.childName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className="w-full p-2 border border-indigo-200 dark:border-indigo-900/50 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-800 dark:text-white"
                      autoFocus
                    />
                    <button 
                      onClick={handleSaveName}
                      className="bg-indigo-600 text-white p-2 rounded-xl"
                    >
                      <Check size={20} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{settings.childName}</h2>
                      <p className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">Hồ sơ bé</p>
                    </div>
                    <button 
                      onClick={() => setIsEditingName(true)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-full transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PIN Protection (Parent only) */}
        {userRole === 'parent' && (
          <div className="p-5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer" onClick={togglePin}>
            <div className="flex items-center gap-4">
              <div className={clsx("p-3 rounded-2xl", settings.pin ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600" : "bg-slate-100 dark:bg-slate-800 text-slate-500")}>
                {settings.pin ? <ShieldCheck size={24} /> : <Lock size={24} />}
              </div>
              <div>
                <h3 className="font-bold text-slate-700 dark:text-slate-200">Khóa ứng dụng</h3>
                <p className="text-xs text-slate-400">{settings.pin ? 'Đang bật' : 'Đang tắt'}</p>
              </div>
            </div>
            <div className={clsx("w-12 h-7 rounded-full p-1 transition-colors", settings.pin ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700")}>
              <div className={clsx("w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform", settings.pin ? "translate-x-5" : "")}></div>
            </div>
          </div>
        )}
      </div>

      {/* Danger Zone (Parent only) */}
      {userRole === 'parent' && (
        <div className="bg-rose-50 dark:bg-rose-900/10 rounded-[32px] border border-rose-100 dark:border-rose-900/20 p-6">
          <div className="flex items-start gap-4 mb-5">
            <div className="p-3 bg-rose-100 dark:bg-rose-900/30 rounded-2xl text-rose-600">
              <AlertCircle size={24} />
            </div>
            <div>
              <h3 className="font-bold text-rose-700 dark:text-rose-400 text-base">Vùng nguy hiểm</h3>
              <p className="text-rose-600/70 dark:text-rose-500/70 text-xs mt-1">Các hành động này không thể hoàn tác.</p>
            </div>
          </div>
          
          <motion.button 
            whileTap={{ scale: 0.98 }}
            onClick={resetData}
            className="w-full bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/30 text-rose-600 font-bold py-4 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <Trash2 size={20} />
            Xóa toàn bộ dữ liệu
          </motion.button>
        </div>
      )}

      <div className="text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-12 pb-8">
        Phiên bản 1.2.0 • Sổ Tay Bé Ngoan
      </div>
    </div>
  );
};

export default Settings;
