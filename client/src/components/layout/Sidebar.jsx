import { useState, useEffect } from 'react';
import useChat from '../../hooks/useChat';
import useAuth from '../../hooks/useAuth';
import ChatList from '../chat/ChatList';
import Button from '../common/Button';
import Input from '../common/Input';
import Modal from '../common/Modal';
import Avatar from '../common/Avatar';
import { Plus, X } from 'lucide-react';
import { searchUsersAPI } from '../../services/authService';

export default function Sidebar() {
  const { user } = useAuth();
  const { chats, selectedChat, accessChat, createGroupChat, fetchChats } = useChat();

  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupSearch, setGroupSearch] = useState('');
  const [groupSearchResults, setGroupSearchResults] = useState([]);
  const [selectedGroupUsers, setSelectedGroupUsers] = useState([]);

  useEffect(() => {
    fetchChats();
  }, []);

  const handleSearch = async (query) => {
    setSearch(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    try {
      const res = await searchUsersAPI(query);
      if (res.success) {
        setSearchResults(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleGroupSearch = async (query) => {
    setGroupSearch(query);
    if (!query.trim()) {
      setGroupSearchResults([]);
      return;
    }
    try {
      const res = await searchUsersAPI(query);
      if (res.success) {
        setGroupSearchResults(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startChat = async (userId) => {
    await accessChat(userId);
    setSearch('');
    setSearchResults([]);
  };

  const handleSelectGroupUser = (userToAdd) => {
    if (selectedGroupUsers.find((u) => u._id === userToAdd._id)) return;
    setSelectedGroupUsers((prev) => [...prev, userToAdd]);
  };

  const handleRemoveGroupUser = (userId) => {
    setSelectedGroupUsers((prev) => prev.filter((u) => u._id !== userId));
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedGroupUsers.length < 2) return;
    try {
      const usersArray = selectedGroupUsers.map((u) => u._id);
      await createGroupChat(groupName, usersArray);
      setIsGroupModalOpen(false);
      setGroupName('');
      setSelectedGroupUsers([]);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <aside
      className={`w-full md:w-80 h-full flex flex-col border-r border-slate-800 bg-[#0F172A] transition-all ${
        selectedChat ? 'hidden md:flex' : 'flex'
      }`}
    >
      <div className="p-4 flex items-center justify-between border-b border-slate-800 gap-2">
        <h2 className="text-xl font-bold text-white">Chats</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsGroupModalOpen(true)}
          className="flex items-center gap-1.5"
        >
          <Plus size={16} /> <span>New Group</span>
        </Button>
      </div>

      <div className="p-3 relative">
        <Input
          placeholder="Search users to chat..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />

        {search.trim() && (
          <div className="absolute left-3 right-3 top-16 bg-[#1E293B] rounded-xl border border-slate-800 shadow-2xl z-30 max-h-60 overflow-y-auto p-2">
            {searchLoading ? (
              <div className="text-center text-xs text-slate-400 py-3">Searching...</div>
            ) : searchResults.length === 0 ? (
              <div className="text-center text-xs text-slate-400 py-3">No users found</div>
            ) : (
              searchResults.map((searchUser) => (
                <button
                  key={searchUser._id}
                  onClick={() => startChat(searchUser._id)}
                  className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 text-left transition"
                >
                  <Avatar user={searchUser} size="sm" />
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {searchUser.name}
                    </div>
                    <div className="text-xs text-slate-400 truncate">{searchUser.email}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <ChatList />
      </div>

      <Modal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        title="Create Group Chat"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Group Name"
            placeholder="Enter group name..."
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-400">
              Add Members (min 2)
            </label>
            <Input
              placeholder="Search user..."
              value={groupSearch}
              onChange={(e) => handleGroupSearch(e.target.value)}
            />

            {selectedGroupUsers.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {selectedGroupUsers.map((u) => (
                  <span
                    key={u._id}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-slate-800 text-slate-200 font-semibold"
                  >
                    {u.name}
                    <button onClick={() => handleRemoveGroupUser(u._id)} className="hover:text-rose-500">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {groupSearch.trim() && (
              <div className="mt-2 border border-slate-800 rounded-lg max-h-40 overflow-y-auto p-1 bg-slate-900">
                {groupSearchResults.map((groupUser) => (
                  <button
                    key={groupUser._id}
                    onClick={() => handleSelectGroupUser(groupUser)}
                    className="w-full flex items-center gap-2 p-1.5 rounded hover:bg-slate-800 text-left text-xs font-medium text-slate-350 transition"
                  >
                    <Avatar user={groupUser} size="sm" showStatus={false} />
                    <span>{groupUser.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Button
            variant="primary"
            onClick={handleCreateGroup}
            disabled={!groupName.trim() || selectedGroupUsers.length < 2}
            className="w-full mt-2"
          >
            Create Group
          </Button>
        </div>
      </Modal>
    </aside>
  );
}
