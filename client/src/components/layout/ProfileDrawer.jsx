import { useRef, useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import Input from '../common/Input';
import Button from '../../components/common/Button';
import { X, Camera } from 'lucide-react';

export default function ProfileDrawer({ isOpen, onClose }) {
  const { user, updateProfile, updateAvatar, loading } = useAuth();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    try {
      await updateProfile(name, email);
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.message || 'Update failed', type: 'error' });
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMessage({ text: '', type: '' });
    try {
      await updateAvatar(file);
      setMessage({ text: 'Avatar updated successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.message || 'Avatar upload failed', type: 'error' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
      />

      <div className="relative w-full max-w-md h-full bg-[#0F172A] border-l border-slate-800 shadow-2xl flex flex-col p-6 overflow-y-auto transition duration-300 transform translate-x-0">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-white">Profile Settings</h3>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">Customize your account configurations</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        {message.text && (
          <div
            className={`w-full p-3 mb-6 rounded-lg text-xs font-semibold text-center border ${
              message.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-[#10B981]'
                : 'bg-rose-500/10 border-rose-500/20 text-[#EF4444]'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <Avatar user={user} size="xl" showStatus={false} />
            <div className="absolute inset-0 bg-slate-900/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-150">
              <Camera size={24} className="text-white" />
            </div>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarChange}
            accept="image/*"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-xs text-[#3B82F6] hover:text-blue-400 font-bold"
          >
            Upload Photo
          </button>
        </div>

        <form onSubmit={handleProfileSubmit} className="flex flex-col gap-5">
          <Input
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button type="submit" isLoading={loading} className="w-full mt-2">
            Save Changes
          </Button>
        </form>
      </div>
    </div>
  );
}
