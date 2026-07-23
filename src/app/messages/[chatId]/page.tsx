"use client";

import { useEffect, useState, useTransition, useRef } from 'react';
import Link from 'next/link';
import { getChatById, sendMessage } from '@/actions/chatActions';

export default function SingleChatPage({ params }: { params: Promise<{ chatId: string }> }) {
  const [chat, setChat] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [isPending, startTransition] = useTransition();
  const [resolvedParams, setResolvedParams] = useState<{ chatId: string } | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    params.then(p => setResolvedParams(p));
  }, [params]);

  useEffect(() => {
    if (resolvedParams) {
      fetchChat();
      
      // The "Jugaad" for real-time group chat!
      // Poll the server every 3 seconds for new messages
      const interval = setInterval(() => {
        fetchChat(false); // pass false to avoid scrolling on every poll
      }, 3000);
      
      return () => clearInterval(interval);
    }
  }, [resolvedParams]);

  const fetchChat = (scrollToBottom = true) => {
    getChatById(resolvedParams!.chatId).then(data => {
      setChat(data);
      setLoading(false);
      if (scrollToBottom) {
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isPending || !chat) return;

    const messageContent = content;
    setContent('');

    startTransition(async () => {
      await sendMessage(chat.id, messageContent);
      fetchChat(); // Refresh chat to show new message
    });
  };

  if (loading) {
    return (
      <div className="bg-white w-full min-h-screen">
        <div className="border-b border-gray-200 px-4 py-3 sticky top-0 bg-white/90 backdrop-blur-md z-10">
          <Link href="/messages" className="mr-4 hover:bg-gray-100 p-2 rounded-full transition-colors inline-block">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"></path></g></svg>
          </Link>
        </div>
        <div className="p-8 text-center text-gray-500">Loading chat...</div>
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="bg-white w-full min-h-screen p-8 text-center text-gray-500">
        Chat not found or you don't have access.
      </div>
    );
  }

  const displayTitle = chat.isGroup ? (chat.name || 'Group Chat') : (chat.members.find((m: any) => m.userId !== chat.members[0].userId)?.user.name || chat.members[0].user.name);

  return (
    <div className="bg-white w-full min-h-screen flex flex-col h-[100dvh]">
      {/* Header */}
      <div className="border-b border-gray-200 px-4 py-3 sticky top-0 bg-white/90 backdrop-blur-md z-10 flex items-center gap-4 flex-shrink-0">
        <Link href="/messages" className="hover:bg-gray-100 p-2 rounded-full transition-colors">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"></path></g></svg>
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-300 rounded-full overflow-hidden">
            <img src={`https://ui-avatars.com/api/?name=${displayTitle}`} alt="avatar" className="w-full h-full object-cover" />
          </div>
          <h1 className="font-bold text-xl leading-tight">{displayTitle}</h1>
        </div>
      </div>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chat.messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">
            No messages yet. Say hello!
          </div>
        ) : (
          chat.messages.map((msg: any) => (
            <div key={msg.id} className="flex gap-3">
              <div className="w-10 h-10 bg-gray-300 rounded-full overflow-hidden flex-shrink-0">
                <img src={`https://ui-avatars.com/api/?name=${msg.sender.name}`} alt="avatar" className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-gray-900">{msg.sender.name}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-2 mt-1 inline-block text-gray-900">
                  {msg.content}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-4 bg-white flex-shrink-0">
        <form onSubmit={handleSend} className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 focus-within:ring-1 focus-within:ring-twitter-blue focus-within:bg-white transition-colors">
          <input 
            type="text" 
            placeholder="Start a new message"
            value={content}
            onChange={e => setContent(e.target.value)}
            disabled={isPending}
            className="flex-1 bg-transparent outline-none py-1 text-gray-900 placeholder-gray-500"
          />
          <button 
            type="submit"
            disabled={!content.trim() || isPending}
            className={`text-twitter-blue rounded-full p-2 hover:bg-blue-50 transition-colors ${
              !content.trim() || isPending ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><g><path d="M2.504 21.866l.526-2.108C3.04 19.719 4 15.823 4 12s-.96-7.719-.97-7.757l-.527-2.109L22.236 12 2.504 21.866zM5.981 13h5.366c.552 0 1-.447 1-1s-.448-1-1-1H5.981c.143-1.631.782-4.148 1.488-5.918L18.423 12l-10.954 6.918c-.706-1.77-1.345-4.287-1.488-5.918z"></path></g></svg>
          </button>
        </form>
      </div>

    </div>
  );
}
