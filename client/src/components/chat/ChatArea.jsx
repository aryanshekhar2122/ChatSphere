import { useEffect, useState, useRef } from 'react';
import useChat from '../../hooks/useChat';
import useAuth from '../../hooks/useAuth';
import useSocket from '../../hooks/useSocket';
import MessageItem from './MessageItem';
import MessageInput from './MessageInput';
import Avatar from '../common/Avatar';
import Spinner from '../common/Spinner';
import Button from '../common/Button';
import Modal from '../common/Modal';
import Input from '../common/Input';
import { ArrowLeft, Settings, Users, LogOut, Trash2 } from 'lucide-react';
import { renameGroupAPI, removeFromGroupAPI } from '../../services/chatService';

export default function ChatArea() {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const {
    selectedChat,
    setSelectedChat,
    messages,
    fetchMessages,
    sendMessage,
    deleteMessage,
    editMessage,
    typingState,
    deleteChat,
  } = useChat();

  const [loading, setLoading] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);

  const handleDeleteChat = async () => {
    if (window.confirm('Are you sure you want to delete this chat? This will remove it from your sidebar.')) {
      try {
        await deleteChat(selectedChat._id);
      } catch (err) {
        alert(err.message || 'Failed to delete chat');
      }
    }
  };
  
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [groupDetails, setGroupDetails] = useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!selectedChat) return;

    setLoading(true);
    fetchMessages(selectedChat._id).finally(() => setLoading(false));

    if (socket) {
      socket.emit('join-room', selectedChat._id);
    }

    setGroupDetails(selectedChat);
    setNewGroupName(selectedChat.chatName || '');
  }, [selectedChat, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingState]);

  if (!selectedChat) {
    return (
      <div className="hidden md:flex flex-1 items-center justify-center bg-[#0F172A] transition-colors">
        <div className="text-center">
          <h3 className="text-lg font-bold text-slate-500">
            Welcome to ChatSphere
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Select a conversation to start chatting.
          </p>
        </div>
      </div>
    );
  }

  const getChatMetadata = () => {
    if (selectedChat.isGroupChat) {
      return {
        name: selectedChat.chatName,
        avatarUser: null,
      };
    }
    const otherUser = selectedChat.participants?.find((u) => u._id !== user?._id);
    return {
      name: otherUser ? otherUser.name : 'ChatSphere User',
      avatarUser: otherUser,
    };
  };

  const { name, avatarUser } = getChatMetadata();

  const handleSendMessage = async (content, attachments) => {
    try {
      await sendMessage(selectedChat._id, content, attachments, replyingTo?._id);
      setReplyingTo(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRenameGroup = async () => {
    if (!newGroupName.trim() || newGroupName === selectedChat.chatName) return;
    try {
      const res = await renameGroupAPI(selectedChat._id, newGroupName);
      if (res.success) {
        setGroupDetails(res.data);
        setSelectedChat(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLeaveGroup = async () => {
    try {
      const res = await removeFromGroupAPI(selectedChat._id, user._id);
      if (res.success) {
        setSelectedChat(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const isTypingActive =
    typingState.chatId === selectedChat._id && typingState.name;

  return (
    <div className="flex-1 h-full flex flex-col bg-[#0F172A] transition-colors">
      <div className="flex h-16 items-center justify-between px-4 bg-[#1E293B] border-b border-slate-800 transition">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setSelectedChat(null)}
            className="md:hidden p-2 text-slate-400 hover:text-white"
          >
            <ArrowLeft size={20} />
          </button>

          {selectedChat.isGroupChat ? (
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-800 text-slate-350">
              <Users size={18} />
            </div>
          ) : (
            <Avatar user={avatarUser} size="md" />
          )}

          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white truncate">
              {name}
            </h4>
            <p className="text-[10px] text-slate-400 truncate">
              {selectedChat.isGroupChat
                ? `${(selectedChat.users || selectedChat.members)?.length || 0} members`
                : (avatarUser?._id && onlineUsers.has(avatarUser._id))
                ? 'Online'
                : 'Offline'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleDeleteChat}
            title="Delete Chat"
            className="p-2 text-rose-400 hover:text-rose-300 rounded-lg hover:bg-rose-950/20 transition animate-fade-in"
          >
            <Trash2 size={18} />
          </button>

          {selectedChat.isGroupChat && (
            <button
              onClick={() => setIsDetailsOpen(true)}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <Settings size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner size="md" />
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <MessageItem
                key={msg._id}
                message={msg}
                onDelete={deleteMessage}
                onReply={setReplyingTo}
              />
            ))}


            {isTypingActive && (
              <div className="flex items-center gap-2 mb-3">
                <div className="px-4 py-2.5 bg-[#1E293B] text-slate-300 rounded-2xl rounded-tl-none border border-slate-850 text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                  <span>{typingState.name} is typing</span>
                  <span className="flex gap-0.5 items-center">
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <MessageInput
        onSendMessage={handleSendMessage}
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
        chatId={selectedChat._id}
      />

      {groupDetails && (
        <Modal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          title="Group Info"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400">Group Name</label>
              <div className="flex gap-2">
                <Input
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                />
                <Button onClick={handleRenameGroup}>Rename</Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-400">
                Members ({(groupDetails.users || groupDetails.members)?.length || 0})
              </label>
              <div className="border border-slate-800 rounded-xl overflow-hidden p-2 bg-[#0F172A] max-h-40 overflow-y-auto">
                {(groupDetails.users || groupDetails.members)?.map((member) => (
                  <div key={member._id} className="flex items-center justify-between py-1.5 border-b border-slate-800 last:border-b-0">
                    <div className="flex items-center gap-2">
                      <Avatar user={member} size="sm" />
                      <span className="text-xs font-semibold text-slate-200">
                        {member?.name} {member?._id === (groupDetails.groupAdmin || groupDetails.admin) && '(Admin)'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Button
              variant="danger"
              onClick={handleLeaveGroup}
              className="flex items-center gap-1.5 justify-center mt-2"
            >
              <LogOut size={16} /> Leave Group
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
