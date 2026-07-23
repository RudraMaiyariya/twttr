"use client";

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { getChats, createChat } from '@/actions/chatActions';
import { searchUsers } from '@/actions/userActions';

export default function MessagesPage() {
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Modal states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [groupName, setGroupName] = useState('');
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    getChats().then((data) => {
      setChats(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      searchUsers(searchQuery).then(setSearchResults);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const handleCreateChat = () => {
    if (selectedUsers.length === 0) return;
    
    startTransition(async () => {
      const userIds = selectedUsers.map(u => u.id);
      const chatId = await createChat(userIds, groupName);
      window.location.href = `/messages/${chatId}`;
    });
  };

  const toggleUserSelection = (user: any) => {
    if (selectedUsers.find(u => u.id === user.id)) {
      setSelectedUsers(selectedUsers.filter(u => u.id !== user.id));
    } else {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  return (
    <div className="bg-white w-full min-h-screen relative">
      <div className="border-b border-gray-200 px-4 py-3 flex justify-between items-center sticky top-0 bg-white/90 backdrop-blur-md z-10">
        <h1 className="font-bold text-xl">Messages</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current text-gray-900"><g><path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6v-2z"></path></g></svg>
        </button>
      </div>
      
      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading chats...</div>
      ) : chats.length === 0 ? (
        <div className="p-12 flex flex-col items-center justify-center text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to your inbox!</h2>
          <p className="text-gray-500 mb-6">Drop a line, share Tweets and more with private conversations between you and others.</p>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-twitter-blue hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-full transition-colors"
          >
            Write a message
          </button>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {chats.map(chat => {
            // Find a member who is not the current user for the display name/avatar
            // Since we can't easily access session here, we just pick the first member
            // Actually let's assume it's a group if isGroup is true
            const displayTitle = chat.isGroup ? (chat.name || 'Group Chat') : (chat.members[0]?.user?.name || 'Chat');
            
            return (
              <Link key={chat.id} href={`/messages/${chat.id}`} className="block p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-300 rounded-full overflow-hidden flex-shrink-0">
                    <img 
                      src={`https://ui-avatars.com/api/?name=${displayTitle}`} 
                      alt="avatar" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-bold text-gray-900 truncate">{displayTitle}</h3>
                      {chat.messages[0] && (
                        <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                          {new Date(chat.messages[0].createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-500 text-sm truncate">
                      {chat.messages[0]?.content || 'No messages yet.'}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {/* New Message Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-[600px] max-h-[80vh] flex flex-col overflow-hidden shadow-xl">
            
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center gap-6">
                <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"></path></g></svg>
                </button>
                <h2 className="font-bold text-xl">New message</h2>
              </div>
              <button 
                onClick={handleCreateChat}
                disabled={selectedUsers.length === 0 || isPending}
                className={`bg-gray-900 hover:bg-black text-white font-bold py-1.5 px-4 rounded-full text-sm transition-colors ${
                  selectedUsers.length === 0 || isPending ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isPending ? 'Creating...' : 'Next'}
              </button>
            </div>

            <div className="p-2 border-b border-gray-200 flex flex-wrap items-center gap-2">
              <span className="text-gray-900 px-2">To:</span>
              {selectedUsers.map(user => (
                <div key={user.id} className="flex items-center gap-1 bg-white border border-gray-300 text-sm font-bold text-twitter-blue rounded-full pl-3 pr-1 py-1 shadow-sm">
                  {user.name}
                  <button onClick={() => toggleUserSelection(user)} className="w-6 h-6 hover:bg-blue-50 rounded-full flex items-center justify-center text-twitter-blue">
                    &times;
                  </button>
                </div>
              ))}
              <input 
                type="text" 
                placeholder="Search people"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 min-w-[120px] outline-none p-2 text-gray-900"
              />
            </div>

            {selectedUsers.length > 1 && (
              <div className="p-4 border-b border-gray-200">
                <input 
                  type="text" 
                  placeholder="Group Name (optional)"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-twitter-blue"
                />
              </div>
            )}

            <div className="flex-1 overflow-y-auto bg-gray-50">
              {searchResults.length > 0 ? (
                <div className="divide-y divide-gray-200">
                  {searchResults.map(user => (
                    <div 
                      key={user.id}
                      onClick={() => toggleUserSelection(user)}
                      className="p-4 flex items-center justify-between hover:bg-gray-100 cursor-pointer transition-colors bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-300 rounded-full overflow-hidden">
                          <img src={`https://ui-avatars.com/api/?name=${user.name}`} alt="avatar" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 leading-tight">{user.name}</p>
                          <p className="text-sm text-gray-500">@{user.name.replace(/\s+/g, '').toLowerCase()}</p>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        selectedUsers.find(u => u.id === user.id) ? 'bg-twitter-blue border-twitter-blue' : 'border-gray-300'
                      }`}>
                        {selectedUsers.find(u => u.id === user.id) && (
                          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4 fill-current text-white"><g><path d="M9.64 18.952l-5.55-4.861 1.317-1.504 3.951 3.459 8.459-10.948L19.4 6.32 9.64 18.952z"></path></g></svg>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : searchQuery.trim() ? (
                <div className="p-8 text-center text-gray-500">No users found.</div>
              ) : null}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
