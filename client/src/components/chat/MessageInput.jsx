import { useState, useRef, useEffect } from 'react';
import useSocket from '../../hooks/useSocket';
import useAuth from '../../hooks/useAuth';
import EmojiPicker from './EmojiPicker';
import ImagePreview from './ImagePreview';
import { Send, Paperclip, X, CornerDownRight } from 'lucide-react';

export default function MessageInput({ onSendMessage, replyingTo, onCancelReply, chatId }) {
  const { socket } = useSocket();
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [typing, setTyping] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!socket || !chatId) return;

    if (content.trim()) {
      if (!typing) {
        setTyping(true);
        socket.emit('typing', { roomId: chatId, name: user.name });
      }

      const lastTypingTime = new Date().getTime();
      const timerLength = 3000;

      const timer = setTimeout(() => {
        const timeNow = new Date().getTime();
        const timeDiff = timeNow - lastTypingTime;
        if (timeDiff >= timerLength && typing) {
          socket.emit('stopTyping', { roomId: chatId });
          setTyping(false);
        }
      }, timerLength);

      return () => clearTimeout(timer);
    } else {
      if (typing) {
        socket.emit('stopTyping', { roomId: chatId });
        setTyping(false);
      }
    }
  }, [content]);

  useEffect(() => {
    if (socket && chatId && typing) {
      socket.emit('stopTyping', { roomId: chatId });
      setTyping(false);
    }
  }, [chatId]);

  const handleBlur = () => {
    if (socket && chatId && typing) {
      socket.emit('stopTyping', { roomId: chatId });
      setTyping(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!content.trim() && files.length === 0) return;

    onSendMessage(content, files);
    setContent('');
    setFiles([]);
    
    if (socket && chatId) {
      socket.emit('stopTyping', { roomId: chatId });
    }
    setTyping(false);
  };

  const handleEmojiSelect = (emoji) => {
    setContent((prev) => prev + emoji);
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...selected]);
  };

  const handleRemoveFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <form onSubmit={handleSend} className="bg-[#1E293B] border-t border-slate-800 transition">
      {replyingTo && (
        <div className="flex items-center justify-between px-4 py-2 bg-slate-900/40 border-b border-slate-850">
          <div className="flex items-center gap-2 text-xs text-[#3B82F6] font-semibold min-w-0">
            <CornerDownRight size={14} className="flex-shrink-0" />
            <span className="truncate">
              Replying to <span className="font-bold">{replyingTo.sender.name}</span>: {replyingTo.text}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancelReply}
            className="p-0.5 text-slate-400 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <ImagePreview files={files} onRemove={handleRemoveFile} />

      <div className="flex items-center gap-2 p-3">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
        >
          <Paperclip size={20} />
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          className="hidden"
        />

        <EmojiPicker onSelect={handleEmojiSelect} />

        <input
          type="text"
          placeholder="Type a message..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={handleBlur}
          className="flex-1 bg-slate-900/60 text-sm text-white placeholder-slate-500 px-4 py-2.5 rounded-xl border border-slate-850 focus:outline-none focus:ring-2 focus:ring-[#3B82F6] transition"
        />

        <button
          type="submit"
          disabled={!content.trim() && files.length === 0}
          className="p-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white disabled:opacity-50 disabled:cursor-not-allowed transition shadow-md"
        >
          <Send size={18} />
        </button>
      </div>
    </form>
  );
}
