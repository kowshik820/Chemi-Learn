import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateAIResponse } from '../utils/aiMentor';
import { Element } from '../data/elements';
import { Send, Bot, User, LogOut } from 'lucide-react';

interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  relatedElement?: Element;
}

interface AIMentorProps {
  isOpen: boolean;
  onClose: () => void;
  selectedElement?: Element | null;
}

const AIMentor: React.FC<AIMentorProps> = ({ isOpen, onClose, selectedElement }) => {
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I am ChemiBot, your chemistry learning assistant.

I can help you with:
- Learning about any element on the periodic table
- Understanding concepts like electronegativity, bonding, and atomic structure
- Comparing different elements
- Fun facts about chemistry
- Study tips for memorizing the periodic table

Try asking me something like "Tell me about carbon" or "What is electronegativity?" You can also click on any element in the periodic table and I will tell you about it!`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const prevSelectedRef = useRef<Element | null>(null);
  useEffect(() => {
    if (selectedElement && isOpen && prevSelectedRef.current !== selectedElement) {
      prevSelectedRef.current = selectedElement;
      const hasAboutElement = messages.some(m => m.content.toLowerCase().includes(selectedElement.name.toLowerCase()));
      if (!hasAboutElement) {
        const timer = setTimeout(() => {
          handleSendMessage(`Tell me about ${selectedElement.name} (${selectedElement.symbol})`);
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [isOpen, selectedElement]);

  const handleSendMessage = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    const userMessage: AIMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 800));

    const response = generateAIResponse(messageText);

    const aiMessage: AIMessage = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: response.content,
      timestamp: new Date(),
      relatedElement: response.relatedElement,
    };

    setMessages(prev => [...prev, aiMessage]);
    setIsTyping(false);
  };

  const suggestedQuestions = [
    'What is electronegativity?',
    'Tell me a fun chemistry fact',
    'Explain chemical bonding',
    'How do I memorize the periodic table?',
    'What are valence electrons?',
    'What are isotopes?',
  ];

  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.match(/^\s*[-*]\s/)) {
        const content = line.replace(/^\s*[-*]\s/, '');
        return (
          <div key={i} className="flex gap-2 items-start py-0.5">
            <span className="text-blue-400 mt-1 flex-shrink-0">•</span>
            <span className="text-sm text-gray-300 leading-relaxed">{content}</span>
          </div>
        );
      }
      if (!line.trim()) return <div key={i} className="h-2" />;
      return (
        <p key={i} className="text-sm text-gray-300 leading-relaxed">
          {line}
        </p>
      );
    });
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-0 left-0 right-0 z-50 flex justify-center sm:justify-end sm:bottom-4 sm:right-4 sm:left-auto sm:w-[560px]"
    >
      <div className="w-full sm:w-[560px] bg-gray-900 border border-gray-700/50 sm:border-b-0 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden h-[70vh] sm:h-[460px]">

        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-gray-700/50">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg flex-shrink-0">
            <Bot size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-bold text-sm">ChemiBot</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-400">Chemistry Mentor</span>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-4">
          <AnimatePresence>
            {messages.map(msg => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[90%] flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  {/* Avatar */}
                  <div className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5 ${
                    msg.role === 'user' ? 'bg-blue-600' : 'bg-gradient-to-br from-blue-500 to-purple-600'
                  }`}>
                    {msg.role === 'user' ? <User size={14} className="text-white" /> : <Bot size={14} className="text-white" />}
                  </div>

                  {/* Message bubble */}
                  <div className={`rounded-2xl px-3 py-2.5 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-md'
                      : 'bg-gray-800/80 text-gray-300 rounded-bl-md border border-gray-700/30'
                  }`}>
                    {msg.role === 'assistant' ? (
                      <div className="space-y-0.5">{renderContent(msg.content)}</div>
                    ) : (
                      <p className="text-sm">{msg.content}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-2"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                <Bot size={14} className="text-white" />
              </div>
              <div className="bg-gray-800/80 rounded-2xl rounded-bl-md px-4 py-3 border border-gray-700/30">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        {messages.length <= 2 && (
          <div className="px-3 pb-2">
            <p className="text-[10px] text-gray-500 mb-1.5 uppercase tracking-wider">Try asking</p>
            <div className="flex flex-wrap gap-1.5">
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(q)}
                  className="px-2.5 py-1 rounded-full bg-gray-800/50 hover:bg-gray-700/50 text-xs text-gray-400 hover:text-white transition-colors border border-gray-700/30"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="px-3 pt-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
              placeholder="Ask about any element or chemistry concept..."
              className="flex-1 bg-gray-800/50 border border-gray-700/30 rounded-xl px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
        </div>

        {/* Exit Button - full width at bottom */}
        <div className="px-3 pt-2 pb-3">
          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 text-red-400 hover:text-red-300 transition-all text-sm font-medium"
          >
            <LogOut size={16} />
            Exit Chat
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default AIMentor;
