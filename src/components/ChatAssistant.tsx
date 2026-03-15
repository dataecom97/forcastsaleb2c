import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Bot, User, Loader2, Minimize2, Maximize2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { DashboardStats } from '../types';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface ChatAssistantProps {
  stats: DashboardStats;
}

export function ChatAssistant({ stats }: ChatAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hello! I am your SalesFlow AI Assistant. How can I help you with your supply chain data today?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      const systemInstruction = `
        You are an expert Supply Chain AI Assistant for the "SalesFlow AI" application.
        The app is designed with SAP Fiori principles.
        Current Dashboard Stats:
        - Total Outbound: ${stats.totalSales}
        - Total Forecast: ${stats.totalForecast}
        - Total Production: ${stats.totalProduction}
        - Total Inventory: ${stats.totalInventory}
        - Forecast Accuracy: ${stats.forecastAccuracy.toFixed(1)}%
        - Days of Cover (DOC): ${stats.daysOfCover.toFixed(1)}
        - Stock Out Risk Count: ${stats.stockOutRiskCount}
        
        Your goal is to help users understand their supply chain data, provide insights based on these numbers, and answer general supply chain management questions.
        Keep your tone professional, helpful, and concise (SAP Fiori style).
        If the user asks about specific products, remind them that you have access to the overall dashboard metrics.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: messages.concat({ role: 'user', text: userMessage }).map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        })),
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const aiText = response.text || "I'm sorry, I couldn't process that request.";
      setMessages(prev => [...prev, { role: 'model', text: aiText }]);
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error connecting to the AI service. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#0070f2] text-white rounded-full shadow-lg flex items-center justify-center z-50 hover:bg-[#005bbd] transition-colors"
      >
        <MessageSquare size={24} />
        {stats.stockOutRiskCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#bb0000] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
            !
          </span>
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? '60px' : '500px'
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-[350px] bg-white border border-[#d9d9d9] shadow-2xl rounded-sm z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#354a5f] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot size={18} className="text-[#4db1ff]" />
                <span className="font-bold text-sm tracking-tight">SalesFlow AI Assistant</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                >
                  {isMinimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f7f7f7]">
                  {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] p-3 rounded-sm text-sm shadow-sm ${
                        m.role === 'user' 
                          ? 'bg-[#0070f2] text-white' 
                          : 'bg-white text-[#32363a] border border-[#d9d9d9]'
                      }`}>
                        <div className="flex items-center gap-2 mb-1 opacity-70">
                          {m.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                          <span className="text-[10px] font-bold uppercase tracking-wider">
                            {m.role === 'user' ? 'You' : 'AI Assistant'}
                          </span>
                        </div>
                        <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-[#d9d9d9] p-3 rounded-sm shadow-sm flex items-center gap-2">
                        <Loader2 size={14} className="animate-spin text-[#0070f2]" />
                        <span className="text-xs text-[#6a6d70]">AI is thinking...</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-[#d9d9d9] bg-white">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Ask about your data..."
                      className="flex-1 bg-[#f2f2f2] border border-[#d9d9d9] rounded-sm px-3 py-2 text-sm focus:border-[#0070f2] focus:bg-white outline-none transition-all"
                    />
                    <button
                      onClick={handleSend}
                      disabled={!input.trim() || isLoading}
                      className="bg-[#0070f2] text-white p-2 rounded-sm hover:bg-[#005bbd] disabled:opacity-50 transition-colors"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                  <p className="text-[9px] text-[#6a6d70] mt-2 text-center uppercase font-bold tracking-tighter">
                    Powered by Gemini AI • Enterprise Supply Chain Intelligence
                  </p>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
