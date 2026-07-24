'use client';

import { useState } from 'react';
import { createConfession } from '@/actions/confessionActions';
import toast from 'react-hot-toast';

export default function ConfessionForm() {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const loadingToast = toast.loading('Sending confession silently...');
    
    try {
      const formData = new FormData();
      formData.append('content', content);
      await createConfession(formData);
      setContent('');
      toast.success('Confession posted anonymously!', { id: loadingToast });
    } catch (error) {
      toast.error('Failed to post confession', { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-card-bg p-4 border-b border-border-color">
      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full resize-none focus:outline-none bg-input-bg border border-border-color rounded-xl text-text-primary p-4 placeholder-text-secondary text-lg min-h-[100px]"
          placeholder="I have a secret..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isSubmitting}
          maxLength={500}
        />
        <div className="flex justify-between items-center mt-3">
          <span className="text-xs text-text-muted">Your identity is hidden to everyone (except Admins)</span>
          <button
            type="submit"
            disabled={!content.trim() || isSubmitting}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded-full transition-colors disabled:opacity-50"
          >
            Confess
          </button>
        </div>
      </form>
    </div>
  );
}
