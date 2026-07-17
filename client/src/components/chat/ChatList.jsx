import useChat from '../../hooks/useChat';
import useAuth from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import { Users } from 'lucide-react';

export default function ChatList() {
  const { user } = useAuth();
  const { chats, selectedChat, setSelectedChat } = useChat();

  const getChatDetails = (chat) => {
    if (chat.isGroupChat) {
      return {
        name: chat.chatName,
        avatarUser: null,
      };
    }
    const otherUser = chat.participants?.find((u) => u._id !== user?._id);
    return {
      name: otherUser ? otherUser.name : 'ChatSphere User',
      avatarUser: otherUser,
    };
  };

  return (
    <div className="flex flex-col p-2 gap-1.5">
      {chats.length === 0 ? (
        <div className="text-center text-xs text-slate-500 py-8">
          No conversations yet. Search above to start chatting!
        </div>
      ) : (
        chats.map((chat) => {
          const isSelected = selectedChat?._id === chat._id;
          const { name, avatarUser } = getChatDetails(chat);

          return (
            <button
              key={chat._id}
              onClick={() => setSelectedChat(chat)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition ${
                isSelected
                  ? 'bg-[#3B82F6] text-white shadow-md'
                  : 'hover:bg-slate-800/60 text-slate-200'
              }`}
            >
              {chat.isGroupChat ? (
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
                  <Users size={18} />
                </div>
              ) : (
                <Avatar user={avatarUser} size="md" />
              )}

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                  <span className={`text-sm font-semibold truncate ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                    {name}
                  </span>
                  {chat.lastMessage && (
                    <span className={`text-[10px] ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                      {new Date(chat.lastMessage.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
                <p className={`text-xs truncate ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                  {chat.lastMessage
                    ? `${chat.lastMessage.sender.name}: ${chat.lastMessage.text || 'Sent attachment'}`
                    : 'No messages yet'}
                </p>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
}
