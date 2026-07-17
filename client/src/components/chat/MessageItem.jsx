import { useState, useRef, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import { MoreVertical, Trash2, Reply, CheckCheck, Check, CornerDownRight, FileText } from 'lucide-react';

export default function MessageItem({ message, onDelete, onReply }) {
  const { user } = useAuth();
  const isSender = message.sender._id === user?._id;
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isRead = message.status === 'read';

  return (
    <div className={`flex flex-col mb-3 ${isSender ? 'items-end' : 'items-start'}`}>
      {message.replyTo && (
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mb-1 max-w-xs truncate">
          <CornerDownRight size={10} />
          <span>Replied to {message.replyTo.sender?.name || 'user'}: {message.replyTo.text}</span>
        </div>
      )}

      <div className="flex items-start gap-1 group relative max-w-[70%]">
        {!isSender && (
          <span className="text-[10px] font-bold text-slate-400 absolute -top-4 left-2">
            {message.sender.name}
          </span>
        )}

        {isSender && (
          <div className="relative self-center opacity-0 group-hover:opacity-100 transition mr-1" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-full text-slate-500 hover:bg-slate-800 transition"
            >
              <MoreVertical size={14} />
            </button>
            {showMenu && (
              <div className="absolute right-0 bottom-6 bg-slate-800 border border-slate-700 rounded-lg shadow-lg py-1 w-28 z-20">
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this message?')) {
                      onDelete(message._id);
                    }
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-[#EF4444] hover:bg-rose-950/20 text-left"
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            )}
          </div>
        )}

        <div
          className={`flex flex-col p-3 rounded-2xl ${
            isSender
              ? 'bg-[#3B82F6] text-white rounded-tr-none'
              : 'bg-[#1E293B] text-slate-200 rounded-tl-none border-none'
          } shadow-sm`}
        >
          {message.text && <p className="text-sm leading-relaxed break-words">{message.text}</p>}


              {/* Display image attachments */}
              {message.image && (
                <div className="mt-2 block overflow-hidden rounded-lg max-h-48 max-w-full">
                  <a href={message.image} target="_blank" rel="noreferrer">
                    <img src={message.image} alt="Attachment" className="object-cover w-full h-full max-h-48 hover:scale-105 transition duration-200" />
                  </a>
                </div>
              )}

              {/* Display document file attachments */}
              {message.file && (
                <div className="mt-2">
                  <a
                    href={message.file}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center gap-2 p-2 rounded-lg text-xs transition ${
                      isSender
                        ? 'bg-white/10 hover:bg-white/20 text-white'
                        : 'bg-slate-900/50 hover:bg-slate-900 text-blue-400 dark:hover:bg-slate-950'
                    }`}
                  >
                    <FileText size={16} />
                    <span className="underline truncate max-w-[120px]">View Attachment</span>
                  </a>
                </div>
              )}

              <div className="flex items-center justify-end gap-1.5 mt-1.5 text-[9px] opacity-70">
                {message.edited && <span>(edited)</span>}
                <span>
                  {new Date(message.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                {isSender && (
                  <span>{isRead ? <CheckCheck size={12} className="text-blue-200" /> : <Check size={12} />}</span>
                )}
              </div>
        </div>


        {!isSender && (
          <button
            onClick={() => onReply(message)}
            className="p-1 rounded-full text-slate-500 hover:bg-slate-800 transition opacity-0 group-hover:opacity-100 self-center ml-1"
            title="Reply"
          >
            <Reply size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
