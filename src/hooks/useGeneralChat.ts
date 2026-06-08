import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from './useAuth';
import {
  createThread,
  getThreads,
  getThreadById,
  getThreadMessages,
  archiveThread,
  unarchiveThread,
} from '@/services/generalChatService';
import {
  startChatSession,
  sendMessage as sendChatMessage,
} from '@/services/generalChatApiService';
import {
  UIGeneralChatThread,
  UIGeneralChatMessage,
  ChatMetadata,
} from '@/lib/types/uiModels';

/**
 * Hook for managing general chat functionality
 * Handles thread creation, message sending, and intent discovery flow
 */
export function useGeneralChat(threadId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;
  const sessionStartedRef = useRef<boolean>(false);

  // Get threads for user
  const {
    data: threads = [],
    isLoading: isLoadingThreads,
    error: threadsError,
    refetch: refetchThreads,
  } = useQuery<UIGeneralChatThread[]>({
    queryKey: ['general-chat-threads', userId],
    queryFn: () => {
      if (!userId) throw new Error('User not authenticated');
      return getThreads(userId, 'active');
    },
    enabled: !!userId,
    staleTime: 1 * 60 * 1000, // 1 minute
  });


  // Get messages for current thread (only if threadId provided)
  const {
    data: messages = [],
    isLoading: isLoadingMessages,
    error: messagesError,
    refetch: refetchMessages,
  } = useQuery<UIGeneralChatMessage[]>({
    queryKey: ['general-chat-messages', threadId],
    queryFn: () => {
      if (!threadId) return [];
      return getThreadMessages(threadId);
    },
    enabled: !!threadId,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Get current thread (only if threadId provided)
  const {
    data: currentThread,
    isLoading: isLoadingThread,
    error: threadError,
  } = useQuery<UIGeneralChatThread | null>({
    queryKey: ['general-chat-thread', threadId],
    queryFn: () => {
      if (!threadId) return null;
      return getThreadById(threadId);
    },
    enabled: !!threadId,
  });

  // Create thread mutation
  const createThreadMutation = useMutation({
    mutationFn: (title?: string) => {
      if (!userId) throw new Error('User not authenticated');
      return createThread(userId, title);
    },
    onSuccess: (newThread) => {
      queryClient.invalidateQueries({ queryKey: ['general-chat-threads', userId] });
      return newThread;
    },
    onError: (error: Error) => {
      console.error('Failed to create thread:', error);
      toast.error(`Failed to create chat: ${error.message}`);
    },
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ threadId, message }: { threadId: string; message: string }) => {
      if (!userId) throw new Error('User not authenticated');
      return await sendChatMessage(threadId, userId, message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['general-chat-messages', threadId] });
      queryClient.invalidateQueries({ queryKey: ['general-chat-thread', threadId] });
      // Also invalidate threads list to refresh title in sidebar
      if (userId) {
        queryClient.invalidateQueries({ queryKey: ['general-chat-threads', userId] });
      }
    },
    onError: (error: Error) => {
      console.error('Failed to send message:', error);
      toast.error(`Failed to send message: ${error.message}`);
    },
  });

  // Start chat session mutation
  const startSessionMutation = useMutation({
    mutationFn: async (threadId: string) => {
      if (!userId) throw new Error('User not authenticated');
      return await startChatSession(threadId, userId);
    },
    onSuccess: (result, threadId) => {
      // Only invalidate if a new message was actually created (result is not null)
      if (result !== null) {
        // Invalidate and refetch messages to show the initial AI greeting
        queryClient.invalidateQueries({ queryKey: ['general-chat-messages', threadId] });
        queryClient.refetchQueries({ queryKey: ['general-chat-messages', threadId] });
      }
    },
    onError: (error: Error) => {
      console.error('Failed to start chat session:', error);
      toast.error(`Failed to start chat: ${error.message}`);
    },
  });

  // Archive thread mutation
  const archiveThreadMutation = useMutation({
    mutationFn: (threadId: string) => archiveThread(threadId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['general-chat-threads', userId] });
      toast.success('Thread archived');
    },
    onError: (error: Error) => {
      console.error('Failed to archive thread:', error);
      toast.error(`Failed to archive thread: ${error.message}`);
    },
  });

  // Unarchive thread mutation
  const unarchiveThreadMutation = useMutation({
    mutationFn: (threadId: string) => unarchiveThread(threadId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['general-chat-threads', userId] });
      toast.success('Thread unarchived');
    },
    onError: (error: Error) => {
      console.error('Failed to unarchive thread:', error);
      toast.error(`Failed to unarchive thread: ${error.message}`);
    },
  });

  // Reset session started flag when thread changes
  useEffect(() => {
    sessionStartedRef.current = false;
  }, [threadId]);

  // Auto-start session when thread is created
  useEffect(() => {
    if (
      threadId &&
      !sessionStartedRef.current &&
      currentThread &&
      messages.length === 0 &&
      !startSessionMutation.isPending
    ) {
      sessionStartedRef.current = true;
      startSessionMutation.mutate(threadId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId, currentThread, messages.length]);

  // Check if input should be locked (checkpoint active)
  const isInputLocked = (): boolean => {
    if (messages.length === 0) return false;
    const lastMessage = messages[messages.length - 1];
    if (lastMessage.sender === 'user') return false;
    
    const metadata = lastMessage.metadata;
    return (
      metadata?.checkpoint_active === true ||
      metadata?.next_step_type === 'checkpoint' ||
      (metadata?.intent_discovery_phase && metadata.intent_discovery_phase !== 'complete')
    );
  };

  // Check if intent discovery is complete
  const isIntentDiscoveryComplete = (): boolean => {
    if (messages.length === 0) return false;
    const lastMessage = messages[messages.length - 1];
    const metadata = lastMessage.metadata;
    return metadata?.intent_discovery_phase === 'complete' || !metadata?.intent_discovery_phase;
  };

  // Get current intent discovery phase
  const getIntentDiscoveryPhase = (): ChatMetadata['intent_discovery_phase'] => {
    if (messages.length === 0) return 'initial';
    const lastMessage = messages[messages.length - 1];
    return lastMessage.metadata?.intent_discovery_phase || null;
  };

  return {
    // Data
    threads,
    currentThread,
    messages,
    
    // Loading states
    isLoadingThreads,
    isLoadingThread,
    isLoadingMessages,
    isSending: sendMessageMutation.isPending,
    isStarting: startSessionMutation.isPending,
    
    // Error states
    threadsError,
    threadError,
    messagesError,
    
    // Actions
    createThread: createThreadMutation.mutateAsync,
    sendMessage: (message: string) => {
      if (!threadId) {
        toast.error('No thread selected');
        return Promise.reject(new Error('No thread selected'));
      }
      return sendMessageMutation.mutateAsync({ threadId, message });
    },
    archiveThread: archiveThreadMutation.mutateAsync,
    unarchiveThread: unarchiveThreadMutation.mutateAsync,
    refetchThreads,
    refetchMessages,
    
    // State helpers
    isInputLocked: isInputLocked(),
    isIntentDiscoveryComplete: isIntentDiscoveryComplete(),
    intentDiscoveryPhase: getIntentDiscoveryPhase(),
  };
}

