import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import { LogOut, Settings, Sun, Moon, MessageSquare } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Header({ onOpenProfile }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('theme') === 'dark' ||
    (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );

  useEffect(() => {
    // Keep dark mode active by default
    document.body.classList.add('dark');
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#1E293B] border-b border-slate-800 shadow-sm transition">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3B82F6] text-white shadow-sm">
            <MessageSquare size={20} />
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-[#3B82F6] to-indigo-400 bg-clip-text text-transparent">
            ChatSphere
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {user && (
            <>
              <button
                onClick={onOpenProfile}
                className="flex items-center gap-2 p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <Avatar user={user} size="sm" showStatus={false} />
                <span className="hidden sm:inline text-sm font-semibold text-slate-350">
                  {user.name}
                </span>
              </button>

              <button
                onClick={() => navigate('/settings')}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                title="Settings"
              >
                <Settings size={18} />
              </button>

              <button
                onClick={logout}
                className="p-2 text-[#EF4444] hover:text-red-400 rounded-lg hover:bg-rose-950/20 transition"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
