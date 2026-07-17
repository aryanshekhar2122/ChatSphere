import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../components/layout/MainLayout';
import { ArrowLeft, Moon, Sun, Bell, Volume2 } from 'lucide-react';

export default function Settings() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('theme') === 'dark'
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    localStorage.getItem('notificationsEnabled') !== 'false'
  );
  const [soundEnabled, setSoundEnabled] = useState(
    localStorage.getItem('soundEnabled') !== 'false'
  );

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('notificationsEnabled', notificationsEnabled ? 'true' : 'false');
    if (notificationsEnabled && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [notificationsEnabled]);

  useEffect(() => {
    localStorage.setItem('soundEnabled', soundEnabled ? 'true' : 'false');
  }, [soundEnabled]);

  return (
    <MainLayout>
      <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-955 transition-colors p-4 sm:p-6 md:p-8 flex justify-center">
        <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm rounded-2xl p-6 sm:p-8 self-start">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-6 font-semibold transition"
          >
            <ArrowLeft size={16} /> Back to Chats
          </button>

          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">Settings</h2>
          <p className="text-xs text-slate-400 mb-8 font-semibold">Customize your application preferences and layout configurations</p>

          <div className="flex flex-col gap-6">
            {/* Dark Theme toggle */}
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/40 text-[#3B82F6] rounded-lg">
                  {darkMode ? <Moon size={20} /> : <Sun size={20} />}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Dark Theme</h4>
                  <p className="text-[10px] text-slate-400">Switch between light and dark UI themes</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                  darkMode ? 'bg-[#3B82F6]' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                    darkMode ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Desktop Notifications toggle */}
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/40 text-[#3B82F6] rounded-lg">
                  <Bell size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Desktop Notifications</h4>
                  <p className="text-[10px] text-slate-400">Display alerts on incoming messages</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                  notificationsEnabled ? 'bg-[#3B82F6]' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                    notificationsEnabled ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Sound Effects toggle */}
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/40 text-[#3B82F6] rounded-lg">
                  <Volume2 size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Sound Effects</h4>
                  <p className="text-[10px] text-slate-400">Play tone indicators on message exchanges</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-300 focus:outline-none ${
                  soundEnabled ? 'bg-[#3B82F6]' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                    soundEnabled ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
