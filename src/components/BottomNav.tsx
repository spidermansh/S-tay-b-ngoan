import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, BarChart2, Calendar, Settings } from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'motion/react';

const BottomNav = () => {
  const navItems = [
    { to: '/', icon: Home, label: 'Trang chủ' },
    { to: '/stats', icon: BarChart2, label: 'Thống kê' },
    { to: '/report', icon: Calendar, label: 'Báo cáo' },
    { to: '/settings', icon: Settings, label: 'Cài đặt' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 pb-safe pt-2 px-6 flex justify-between items-center z-50 max-w-md mx-auto rounded-t-[32px] shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
      {navItems.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center gap-1 p-2 transition-all duration-300 relative',
              isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            )
          }
        >
          {({ isActive }) => (
            <>
              <motion.div
                animate={isActive ? { scale: 1.2, y: -2 } : { scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 17 }}
              >
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </motion.div>
              <span className={clsx("text-[10px] font-bold uppercase tracking-tighter transition-all", isActive ? "opacity-100 scale-100" : "opacity-70 scale-90")}>
                {label}
              </span>
              {isActive && (
                <motion.div 
                  layoutId="nav-indicator"
                  className="absolute -bottom-1 w-1 h-1 bg-indigo-600 dark:bg-indigo-400 rounded-full"
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNav;
