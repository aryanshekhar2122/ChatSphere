import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import MainLayout from '../../components/layout/MainLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Avatar from '../../components/common/Avatar';
import { Camera, Save, ArrowLeft } from 'lucide-react';

export default function Profile() {
  const { user, updateProfile, updateAvatar, loading } = useAuth();
  const navigate = useNavigate();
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
      setMessage({ text: 'Avatar uploaded successfully!', type: 'success' });
    } catch (err) {
      setMessage({ text: err.message || 'Avatar upload failed', type: 'error' });
    }
  };

  return (
    <MainLayout>
      <div className="flex-1 overflow-y-auto bg-[#0F172A] transition-colors p-4 sm:p-6 md:p-8 flex justify-center">
        <div className="w-full max-w-xl bg-slate-900 border border-slate-800 shadow-xl rounded-2xl p-6 sm:p-8 self-start">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-200 mb-6 font-semibold transition"
          >
            <ArrowLeft size={16} /> Back to Chats
          </button>

          <h2 className="text-xl font-bold text-white mb-2">My Profile</h2>
          <p className="text-xs text-slate-400 mb-8 font-semibold">Manage your avatar and account information</p>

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
              className="text-xs text-[#3B82F6] font-bold hover:underline"
            >
              Upload New Photo
            </button>
          </div>

          <form onSubmit={handleProfileSubmit} className="flex flex-col gap-5">
            <Input
              label="Full Name"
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

            <Button type="submit" isLoading={loading} className="w-full mt-2 flex items-center justify-center gap-2">
              <Save size={16} /> Save Changes
            </Button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
