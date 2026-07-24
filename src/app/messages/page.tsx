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

  // Debounce timer
  const [searchTimer, setSearchTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    getChats().then((data) => {
      setChats(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    // Debounce search in modal
    if (searchTimer) clearTimeout(searchTimer);
    
    if (searchQuery.trim()) {
      const timer = setTimeout(() => {
        searchUsers(searchQuery).then(setSearchResults);
      }, 300);
      setSearchTimer(timer);
    } else {
      setSearchResults([]);
    }

    return () => {
      if (searchTimer) clearTimeout(searchTimer);
    };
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

  // Get the display name for a chat — fix: use _currentUserId to find the "other" person
  const getChatDisplayTitle = (chat: any) => {
    if (chat.isGroup) return chat.name || 'Group Chat';
    const currentUserId = chat._currentUserId;
    const otherMember = chat.members.find((m: any) => m.userId !== currentUserId);
    return otherMember?.user?.name || 'Chat';
  };

  return (
    <div className="bg-card-bg w-full min-h-screen relative">
      <div className="border-b border-border-color px-4 py-3 flex justify-between items-center sticky top-0 bg-header-bg backdrop-blur-md z-10">
        <h1 className="font-bold text-xl text-text-primary">Messages</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="w-9 h-9 rounded-full hover:bg-sidebar-hover flex items-center justify-center transition-colors text-text-primary"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.2 8.4c.5.38.8.97.8 1.58v7.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"/><path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"/><path d="M16 4h6"/><path d="M19 1v6"/></svg>
        </button>
      </div>
      
      {loading ? (
        <div className="p-8 text-center text-text-secondary">Loading chats...</div>
      ) : chats.length === 0 ? (
        <div className="p-12 flex flex-col items-center justify-center text-center">
          <h2 className="text-2xl font-bold text-text-primary mb-2">Welcome to your inbox!</h2>
          <p className="text-text-secondary mb-6">Drop a line, share Tweets and more with private conversations between you and others.</p>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-twitter-blue hover:bg-twitter-blue-hover text-white font-bold py-3 px-6 rounded-full transition-colors"
          >
            Write a message
          </button>
        </div>
      ) : (
        <div className="divide-y divide-border-color">
          {chats.map(chat => {
            const displayTitle = getChatDisplayTitle(chat);
            
            return (
              <Link key={chat.id} href={`/messages/${chat.id}`} className="block p-4 hover:bg-card-bg-hover transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-text-muted rounded-full overflow-hidden flex-shrink-0">
                    <img 
                      src={`https://ui-avatars.com/api/?name=${displayTitle}`} 
                      alt="avatar" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-bold text-text-primary truncate">{displayTitle}</h3>
                      {chat.messages[0] && (
                        <span className="text-xs text-text-secondary flex-shrink-0 ml-2">
                          {new Date(chat.messages[0].createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <p className="text-text-secondary text-sm truncate">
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
        <div 
          className="fixed inset-0 bg-modal-overlay z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
        >
          <div className="bg-card-bg rounded-xl w-full max-w-[600px] max-h-[80vh] flex flex-col overflow-hidden shadow-md">
            
            <div className="flex items-center justify-between p-4 border-b border-border-color">
              <div className="flex items-center gap-6">
                <button onClick={() => setShowModal(false)} className="w-9 h-9 rounded-full hover:bg-sidebar-hover flex items-center justify-center transition-colors text-text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
                <h2 className="font-bold text-xl text-text-primary">New message</h2>
              </div>
              <button 
                onClick={handleCreateChat}
                disabled={selectedUsers.length === 0 || isPending}
                className={`bg-twitter-blue hover:bg-twitter-blue-hover text-white font-bold py-1.5 px-4 rounded-full text-sm transition-colors ${
                  selectedUsers.length === 0 || isPending ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isPending ? 'Creating...' : 'Next'}
              </button>
            </div>

            <div className="p-2 border-b border-border-color flex flex-wrap items-center gap-2">
              <span className="text-text-primary px-2">To:</span>
              {selectedUsers.map(user => (
                <div key={user.id} className="flex items-center gap-1 bg-card-bg border border-border-color text-sm font-bold text-twitter-blue rounded-full pl-3 pr-1 py-1 shadow-sm">
                  {user.name}
                  <button onClick={() => toggleUserSelection(user)} className="w-6 h-6 hover:bg-sidebar-hover rounded-full flex items-center justify-center text-twitter-blue">
                    &times;
                  </button>
                </div>
              ))}
              <input 
                type="text" 
                placeholder="Search people"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 min-w-[120px] outline-none p-2 text-text-primary bg-transparent placeholder-text-muted"
              />
            </div>

            {selectedUsers.length > 1 && (
              <div className="p-4 border-b border-border-color">
                <input 
                  type="text" 
                  placeholder="Group Name (optional)"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full border border-input-border rounded p-2 text-sm focus:outline-none focus:border-twitter-blue bg-input-bg text-text-primary placeholder-text-muted"
                />
              </div>
            )}

            <div className="flex-1 overflow-y-auto bg-card-bg-secondary">
              {searchResults.length > 0 ? (
                <div className="divide-y divide-border-color">
                  {searchResults.map(user => (
                    <div 
                      key={user.id}
                      onClick={() => toggleUserSelection(user)}
                      className="p-4 flex items-center justify-between hover:bg-card-bg-hover cursor-pointer transition-colors bg-card-bg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-text-muted rounded-full overflow-hidden">
                          <img src={`https://ui-avatars.com/api/?name=${user.name}`} alt="avatar" className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-text-primary leading-tight">{user.name}</p>
                          <p className="text-sm text-text-secondary">@{user.name.replace(/\s+/g, '').toLowerCase()}</p>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        selectedUsers.find(u => u.id === user.id) ? 'bg-twitter-blue border-twitter-blue' : 'border-text-muted'
                      }`}>
                        {selectedUsers.find(u => u.id === user.id) && (
                          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4 fill-current text-white"><g><path d="M9.64 18.952l-5.55-4.861 1.317-1.504 3.951 3.459 8.459-10.948L19.4 6.32 9.64 18.952z"></path></g></svg>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : searchQuery.trim() ? (
                <div className="p-8 text-center text-text-secondary">No users found.</div>
              ) : null}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
