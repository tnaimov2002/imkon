/**
 * useRealtimeChat — Supabase Realtime hook for live chat messaging.
 *
 * Subscribes to the `chat_messages` table for a given conversation
 * and provides live message updates, typing indicators via Presence,
 * and message delivery status tracking.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, supabaseAny } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthProvider';

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type: 'text' | 'image' | 'file' | 'system';
  status: 'sending' | 'sent' | 'delivered' | 'read';
  reply_to_id: string | null;
  created_at: string;
  updated_at: string;
}

interface TypingUser {
  user_id: string;
  name: string;
  started_at: number;
}

interface UseRealtimeChatOptions {
  conversationId: string;
  pageSize?: number;
}

interface UseRealtimeChatReturn {
  messages: ChatMessage[];
  loading: boolean;
  hasMore: boolean;
  typingUsers: TypingUser[];
  sendMessage: (content: string, type?: ChatMessage['message_type']) => Promise<void>;
  loadMore: () => Promise<void>;
  setTyping: (isTyping: boolean) => void;
  markAsRead: (messageId: string) => Promise<void>;
}

export function useRealtimeChat({
  conversationId,
  pageSize = 30,
}: UseRealtimeChatOptions): UseRealtimeChatReturn {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Fetch initial messages
  useEffect(() => {
    if (!conversationId || !user?.id) return;

    (async () => {
      setLoading(true);
      try {
        const { data } = await supabaseAny
          .from('chat_messages')
          .select('*')
          .eq('conversation_id', conversationId)
          .order('created_at', { ascending: false })
          .limit(pageSize);

        const msgs = ((data as ChatMessage[]) ?? []).reverse();
        setMessages(msgs);
        setHasMore(msgs.length === pageSize);
      } catch {
        setMessages([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [conversationId, user?.id, pageSize]);

  // Subscribe to real-time changes + typing presence
  useEffect(() => {
    if (!conversationId || !user?.id) return;

    const channel = supabase
      .channel(`chat:${conversationId}`)
      // New messages
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const msg = payload.new as ChatMessage;
          setMessages((prev) => {
            // Avoid duplicates (optimistic insert)
            if (prev.some((m) => m.id === msg.id)) return prev;
            return [...prev, msg];
          });
        },
      )
      // Message updates (read receipts)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const updated = payload.new as ChatMessage;
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? updated : m)),
          );
        },
      )
      // Typing indicators via Presence
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{ user_id: string; name: string; is_typing: boolean }>();
        const typing: TypingUser[] = [];
        for (const presences of Object.values(state)) {
          for (const presence of presences) {
            if (presence.is_typing && presence.user_id !== user.id) {
              typing.push({
                user_id: presence.user_id,
                name: presence.name,
                started_at: Date.now(),
              });
            }
          }
        }
        setTypingUsers(typing);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: user.id,
            name: user.user_metadata?.full_name ?? user.email ?? 'User',
            is_typing: false,
          });
        }
      });

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [conversationId, user?.id, user?.email, user?.user_metadata?.full_name]);

  // Send message
  const sendMessage = useCallback(
    async (content: string, type: ChatMessage['message_type'] = 'text') => {
      if (!user?.id || !conversationId || !content.trim()) return;

      // Optimistic insert
      const optimisticMsg: ChatMessage = {
        id: `temp-${Date.now()}`,
        conversation_id: conversationId,
        sender_id: user.id,
        content: content.trim(),
        message_type: type,
        status: 'sending',
        reply_to_id: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticMsg]);

      const { data, error } = await supabaseAny
        .from('chat_messages')
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          content: content.trim(),
          message_type: type,
          status: 'sent',
        })
        .select()
        .single();

      if (error) {
        // Mark as failed
        setMessages((prev) =>
          prev.map((m) =>
            m.id === optimisticMsg.id ? { ...m, status: 'sending' as const } : m,
          ),
        );
        return;
      }

      // Replace optimistic with real
      if (data) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === optimisticMsg.id ? (data as ChatMessage) : m,
          ),
        );
      }
    },
    [user?.id, conversationId],
  );

  // Load more messages (pagination)
  const loadMore = useCallback(async () => {
    if (!conversationId || !hasMore || loading) return;

    const oldest = messages[0];
    if (!oldest) return;

    const { data } = await supabaseAny
      .from('chat_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .lt('created_at', oldest.created_at)
      .order('created_at', { ascending: false })
      .limit(pageSize);

    const older = ((data as ChatMessage[]) ?? []).reverse();
    setMessages((prev) => [...older, ...prev]);
    setHasMore(older.length === pageSize);
  }, [conversationId, hasMore, loading, messages, pageSize]);

  // Set typing indicator
  const setTyping = useCallback(
    (isTyping: boolean) => {
      if (!channelRef.current || !user?.id) return;
      channelRef.current.track({
        user_id: user.id,
        name: user.user_metadata?.full_name ?? user.email ?? 'User',
        is_typing: isTyping,
      });
    },
    [user?.id, user?.email, user?.user_metadata?.full_name],
  );

  // Mark message as read
  const markAsRead = useCallback(
    async (messageId: string) => {
      await supabaseAny
        .from('chat_messages')
        .update({ status: 'read' })
        .eq('id', messageId)
        .neq('sender_id', user?.id ?? '');
    },
    [user?.id],
  );

  return {
    messages,
    loading,
    hasMore,
    typingUsers,
    sendMessage,
    loadMore,
    setTyping,
    markAsRead,
  };
}
