import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, User, Bot, Sparkles, Trash2, BookOpen } from 'lucide-react';
import { useAppStore } from '../store';

const AITutorChat = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { chatHistory, addChatMessage, resetChat, selectedBone, analysisResult } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    addChatMessage('user', userMessage);
    setLoading(true);

    // Prepare context
    let context = "";
    if (selectedBone) context += `The user is currently looking at the ${selectedBone} bone. `;
    if (analysisResult) context += `The user has an X-ray report showing ${analysisResult.analysis.diagnosis} in the ${analysisResult.analysis.anatomy}. `;

    try {
      const res = await axios.post('http://localhost:8000/chat', {
        message: userMessage,
        history: chatHistory,
        context: context
      });
      addChatMessage('assistant', res.data.response);
    } catch (err) {
      console.error(err);
      addChatMessage('assistant', 'Sorry, I am having trouble connecting to my neural network. Please check your API key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-4xl mx-auto glass-panel rounded-2xl overflow-hidden border border-cyan-900/30">
      {/* Chat Header */}
      <div className="p-4 bg-slate-900/50 border-b border-cyan-900/30 flex justify-between items-center">
         <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/20 rounded-full text-cyan-400">
               <Sparkles size={20} />
            </div>
            <div>
               <h3 className="font-bold text-slate-200">AI Medical Tutor</h3>
               <p className="text-[10px] text-cyan-500 uppercase tracking-widest font-bold">Online • Powered by Gemini</p>
            </div>
         </div>
         <button 
           onClick={resetChat}
           className="p-2 text-slate-500 hover:text-red-400 transition-colors"
         >
            <Trash2 size={18} />
         </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
        {chatHistory.map((msg, i) => (
          <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`
               w-10 h-10 rounded-full flex items-center justify-center shrink-0
               ${msg.role === 'user' ? 'bg-cyan-600' : 'bg-slate-800 border border-cyan-500/30'}
            `}>
              {msg.role === 'user' ? <User size={20} /> : <Bot size={20} className="text-cyan-400" />}
            </div>
            <div className={`
               max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed
               ${msg.role === 'user' 
                 ? 'bg-cyan-900/40 text-slate-100 rounded-tr-none border border-cyan-500/20' 
                 : 'bg-slate-800/40 text-slate-300 rounded-tl-none border border-slate-700/50'}
            `}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-4 animate-pulse">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">
               <Bot size={20} className="text-slate-600" />
            </div>
            <div className="bg-slate-800/40 p-4 rounded-2xl rounded-tl-none w-24 flex gap-1 items-center justify-center">
               <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}} />
               <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}} />
               <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}} />
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-slate-900/50 border-t border-cyan-900/30">
        <div className="flex gap-3">
          <button className="p-3 text-slate-500 hover:text-cyan-400 transition-colors">
            <BookOpen size={20} />
          </button>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about anatomy, fractures, or radiology..."
            className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2 text-slate-200 outline-none focus:border-cyan-500/50 transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="p-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl disabled:opacity-50 transition-all shadow-lg shadow-cyan-900/20"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-600 mt-2 italic">
          Educational AI may generate inaccurate medical info. Consult a professional.
        </p>
      </div>
    </div>
  );
};

export default AITutorChat;
