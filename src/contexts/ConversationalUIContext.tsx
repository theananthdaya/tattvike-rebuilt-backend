import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ConversationalUIContextType {
  isOpen: boolean;
  voiceEnabled: boolean;
  openConversation: () => void;
  closeConversation: () => void;
  toggleVoiceMode: () => void;
}

const ConversationalUIContext = createContext<ConversationalUIContextType | undefined>(undefined);

export const ConversationalUIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true); // Default to voice enabled

  const openConversation = () => {
    setIsOpen(true);
    // Reset voice enabled to default when opening
    setVoiceEnabled(true);
  };

  const closeConversation = () => {
    setIsOpen(false);
  };

  const toggleVoiceMode = () => {
    setVoiceEnabled(prev => !prev);
  };

  return (
    <ConversationalUIContext.Provider 
      value={{ 
        isOpen, 
        voiceEnabled,
        openConversation, 
        closeConversation,
        toggleVoiceMode
      }}
    >
      {children}
    </ConversationalUIContext.Provider>
  );
};

export const useConversationalUI = () => {
  const context = useContext(ConversationalUIContext);
  if (context === undefined) {
    throw new Error('useConversationalUI must be used within a ConversationalUIProvider');
  }
  return context;
};
