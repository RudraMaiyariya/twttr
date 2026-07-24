"use client";

import { useEffect, useState, useTransition, useRef } from 'react';
import Link from 'next/link';
import { getChatById, sendMessage } from '@/actions/chatActions';
import useSWR from 'swr';
import { ArrowLeft, Send } from 'lucide-react';

export default function SingleChatPage({ params }: { params: Promise<{ chatId: string }> }) {
  const [content, setContent] = useState('');
  const [isPending, startTransition] = useTransition();
  const [resolvedParams, setResolvedParams] = useState<{ chatId: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    params.then(p => setResolvedParams(p));
  }, [params]);

  // Use SWR to automatically poll every 10s and cache chat data
  const { data: chat, error, isLoading, mutate } = useSWR(
    resolvedParams ? `chat-${resolvedParams.chatId}` : null,
    () => getChatById(resolvedParams!.chatId).then(res => {
      // Small timeout to allow render before scrolling
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return res;
    }),
    { refreshInterval: 10000, revalidateOnFocus: true }
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isPending || !chat) return;

    const messageContent = content;
    setContent('');

    // Optimistically update UI
    mutate({
      ...chat,
      messages: [
        ...chat.messages, 
        { 
          id: Date.now().toString(), 
          content: messageContent, 
          createdAt: new Date(), 
          sender: { name: 'You' } 
        } as any
      ]
    }, false);

    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);

    startTransition(async () => {
      await sendMessage(chat.id, messageContent);
      mutate(); // Revalidate from server after sending
    });
  };

  if (isLoading || !resolvedParams) {
    return (
      <div className="bg-card-bg w-full min-h-screen">
        <div className="border-b border-border-color px-4 py-3 sticky top-0 bg-header-bg backdrop-blur-md z-10">
          <Link href="/messages" className="mr-4 hover:bg-sidebar-hover p-2 rounded-full transition-colors inline-block">
            <ArrowLeft size={20} />
          </Link>
        </div>
        <div className="p-8 flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-twitter-blue"></div>
        </div>
      </div>
    );
  }

  if (!chat || error) {
    return (
      <div className="bg-card-bg w-full min-h-screen p-8 text-center text-text-secondary">
        Chat not found or you don&apos;t have access.
      </div>
    );
  }

  const currentUserId = chat._currentUserId;
  const displayTitle = chat.isGroup 
    ? (chat.name || 'Group Chat') 
    : (chat.members.find((m: any) => m.userId !== currentUserId)?.user?.name || 'Chat');

  return (
    <div className="bg-card-bg w-full min-h-screen flex flex-col h-[100dvh]">
      {/* Header */}
      <div className="border-b border-border-color px-4 py-3 sticky top-0 bg-header-bg backdrop-blur-md z-10 flex items-center gap-6 flex-shrink-0">
        <Link href="/messages" className="hover:bg-sidebar-hover p-2 rounded-full transition-colors text-text-primary">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-text-muted rounded-full overflow-hidden">
            <img src={`https://ui-avatars.com/api/?name=${displayTitle}`} alt="avatar" className="w-full h-full object-cover" />
          </div>
          <h1 className="font-bold text-xl leading-tight text-text-primary">{displayTitle}</h1>
        </div>
      </div>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chat.messages.length === 0 ? (
          <div className="text-center text-text-secondary mt-10">
            No messages yet. Say hello!
          </div>
        ) : (
          chat.messages.map((msg: any) => (
            <div key={msg.id} className="flex gap-3">
              <div className="w-10 h-10 bg-text-muted rounded-full overflow-hidden flex-shrink-0">
                <img src={`https://ui-avatars.com/api/?name=${msg.sender.name}`} alt="avatar" className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-text-primary">{msg.sender.name}</span>
                  <span className="text-[13px] text-text-secondary">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="bg-card-bg-secondary rounded-2xl rounded-tl-sm px-4 py-2 mt-1 inline-block text-text-primary text-[15px]">
                  {msg.content}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border-color p-4 bg-card-bg flex-shrink-0">
        <form onSubmit={handleSend} className="flex items-center gap-2 bg-input-bg rounded-full px-4 py-2 focus-within:ring-1 focus-within:ring-twitter-blue focus-within:bg-card-bg transition-colors">
          <input 
            type="text" 
            placeholder="Start a new message"
            value={content}
            onChange={e => setContent(e.target.value)}
            disabled={isPending}
            className="flex-1 bg-transparent outline-none py-1.5 text-text-primary placeholder-text-muted"
          />
          <button 
            type="submit"
            disabled={!content.trim() || isPending}
            className={`text-twitter-blue rounded-full p-2 hover:bg-twitter-blue/10 transition-colors ${
              !content.trim() || isPending ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Send size={20} />
          </button>
        </form>
      </div>

    </div>
  );
}
