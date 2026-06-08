import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ChatOverlayContextType {
  isOpen: boolean;
  openChat: () => void;
  closeChat: () => void;
}

const ChatOverlayContext = createContext<ChatOverlayContextType | undefined>(undefined);

export const ChatOverlayProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);

  const openChat = () => setIsOpen(true);
  const closeChat = () => setIsOpen(false);

  return (
    <ChatOverlayContext.Provider value={{ isOpen, openChat, closeChat }}>
      {children}
    </ChatOverlayContext.Provider>
  );
};

export const useChatOverlay = () => {
  const context = useContext(ChatOverlayContext);
  if (context === undefined) {
    throw new Error('useChatOverlay must be used within a ChatOverlayProvider');
  }
  return context;
};


