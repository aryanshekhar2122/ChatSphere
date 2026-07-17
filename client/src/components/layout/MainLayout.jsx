import { useState } from 'react';
import Header from './Header';
import ProfileDrawer from './ProfileDrawer';

export default function MainLayout({ children }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0F172A] text-slate-100 transition-colors duration-200">
      <Header onOpenProfile={() => setIsDrawerOpen(true)} />
      <main className="flex-1 overflow-hidden relative flex">
        {children}
      </main>
      <ProfileDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </div>
  );
}
