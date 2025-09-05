'use client';
import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Chat, Message } from '@/types';
import { useAuth } from './AuthContext';
import { socket } from '@/lib/socket';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface ChatState {
  chats: Chat[];
  activeChat: Chat | null;
  loading: boolean;
  connected: boolean;
}

interface ChatContextType extends ChatState {
  fetchChats: () => Promise<void>;
  createChat: (buyerId: string, sellerId: string, listingId: string) => Promise<string>;
  setActiveChat: (chatId: string) => Promise<void>;
  sendMessage: (content: string) => void;
  joinChat: (chatId: string) => void;
  leaveChat: (chatId: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

type ChatAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CONNECTED'; payload: boolean }
  | { type: 'SET_CHATS'; payload: Chat[] }
  | { type: 'SET_ACTIVE_CHAT'; payload: Chat | null }
  | { type: 'ADD_MESSAGE'; payload: { chatId: string; message: Message } }
  | { type: 'ADD_CHAT'; payload: Chat };

const chatReducer = (state: ChatState, action: ChatAction): ChatState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_CONNECTED':
      return { ...state, connected: action.payload };
    case 'SET_CHATS':
      return { ...state, chats: action.payload, loading: false };
    case 'SET_ACTIVE_CHAT':
      return { ...state, activeChat: action.payload };
    case 'ADD_MESSAGE':
      return {
        ...state,
        chats: state.chats.map(chat =>
          chat._id === action.payload.chatId
            ? { ...chat, messages: [...chat.messages, action.payload.message] }
            : chat
        ),
        activeChat:
          state.activeChat?._id === action.payload.chatId
            ? { ...state.activeChat, messages: [...state.activeChat.messages, action.payload.message] }
            : state.activeChat,
      };
    case 'ADD_CHAT':
      return { ...state, chats: [action.payload, ...state.chats] };
    default:
      return state;
  }
};

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(chatReducer, {
    chats: [],
    activeChat: null,
    loading: false,
    connected: false,
  });

  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Connect to socket
      socket.connect();
      
      socket.on('connect', () => {
        dispatch({ type: 'SET_CONNECTED', payload: true });
      });

      socket.on('disconnect', () => {
        dispatch({ type: 'SET_CONNECTED', payload: false });
      });

      socket.on('new-message', (data: { chatId: string; message: Message }) => {
        dispatch({ type: 'ADD_MESSAGE', payload: data });
      });

      return () => {
        socket.off('connect');
        socket.off('disconnect');
        socket.off('new-message');
        socket.disconnect();
      };
    }
  }, [isAuthenticated, user]);

  const fetchChats = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await api.get('/chat/my-chats');
      dispatch({ type: 'SET_CHATS', payload: response.data });
    } catch (error) {
      console.error('Error fetching chats:', error);
      toast.error('Failed to load chats');
    }
  };

  const createChat = async (buyerId: string, sellerId: string, listingId: string): Promise<string> => {
    try {
      const response = await api.post('/chat', {
        buyerId,
        sellerId,
        listingId,
      });
      
      const newChat = response.data;
      dispatch({ type: 'ADD_CHAT', payload: newChat });
      return newChat._id;
    } catch (error) {
      console.error('Error creating chat:', error);
      toast.error('Failed to start chat');
      throw error;
    }
  };

  const setActiveChat = async (chatId: string) => {
    try {
      const response = await api.get(`/chat/${chatId}`);
      dispatch({ type: 'SET_ACTIVE_CHAT', payload: response.data });
    } catch (error) {
      console.error('Error setting active chat:', error);
      toast.error('Failed to load chat');
    }
  };

  const sendMessage = (content: string) => {
    if (state.activeChat && user && state.connected) {
      socket.emit('send-message', {
        chatId: state.activeChat._id,
        senderId: user._id,
        content,
      });
    }
  };

  const joinChat = (chatId: string) => {
    if (user && state.connected) {
      socket.emit('join-chat', {
        chatId,
        userId: user._id,
      });
    }
  };

  const leaveChat = (chatId: string) => {
    if (state.connected) {
      socket.emit('leave-chat', { chatId });
    }
  };

  return (
    <ChatContext.Provider
      value={{
        ...state,
        fetchChats,
        createChat,
        setActiveChat,
        sendMessage,
        joinChat,
        leaveChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};