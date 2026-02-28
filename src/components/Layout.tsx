import React from 'react';
import BottomNav from './BottomNav';
import { Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { clsx } from 'clsx';

const Layout = () => {
  const { darkMode } = useApp();

  return (
    <div className={clsx("min-h-screen flex justify-center transition-colors duration-300", darkMode ? "bg-slate-950" : "bg-slate-50")}>
      <div className="w-full max-w-md bg-white dark:bg-slate-900 min-h-screen shadow-2xl relative flex flex-col overflow-hidden">
        {/* Header Decoration */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 z-50"></div>
        
        <main className="flex-1 overflow-y-auto pb-28 px-4 pt-6 scroll-smooth">
          <Outlet />
        </main>
        
        <BottomNav />
      </div>
    </div>
  );
};

export default Layout;
