import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../store';
import { ErrorBoundary } from '../components/ErrorBoundary';
import axios from 'axios';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Trash2,
  Brain,
  Info,
  Copy,
  Save,
  RotateCcw,
  XCircle,
  ChevronRight
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const AITutor = () => {
  const { chatHistory, setChatHistory, selectedBone, boneDetails, analysisResult, quizResults, saveNote } = useAppStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, isLoading]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleSend = async (overrideMessage?: string) => {
    const messageToSend = overrideMessage || input;
    if (!messageToSend.trim() || isLoading) return;

    const userMessage = messageToSend.trim();
    setInput('');
    setIsLoading(true);
    setError(null);

    // Cancel previous request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    // Context for AI
    const context = {
      currentlyExploring: selectedBone,
      boneData: boneDetails,
      radiologyFindings: analysisResult ? {
         anatomy: analysisResult.anatomy_identified,
         impression: analysisResult.impression,
         differential: analysisResult.differential_diagnosis
      } : null,
      quizResults: quizResults
    };

    // Optimistic update
    const userMsgObj = { role: 'user', parts: [userMessage] };
    setChatHistory([...chatHistory, userMsgObj]);

    try {
      const response = await axios.post(`${API_URL}/api/chat`, {
        message: userMessage,
        history: chatHistory,
        context: context
      }, {
        signal: abortControllerRef.current.signal,
        timeout: 60000 // 60s timeout for complex medical reasoning
      });

      const data = response.data;
      
      const assistantMsgObj = { 
        role: 'model', 
        parts: [data.answer],
        suggested_questions: data.suggested_questions,
        sources: data.sources
      };
      
      setChatHistory([...chatHistory, userMsgObj, assistantMsgObj]);
    } catch (err: any) {
      if (axios.isCancel(err)) {
        console.log("Request cancelled");
        return;
      }
      
      console.error("Chat failed:", err);
      const errorMessage = err.response?.data?.detail || err.message || "Unknown error";
      setError(errorMessage);
      
      setChatHistory([...chatHistory, userMsgObj, { 
        role: 'model', 
        parts: [`I encountered an error: ${errorMessage}. Please check your connection to the local AI engine and try again.`] 
      }]);
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const clearChat = () => {
    setChatHistory([]);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleSave = (text: string) => {
    const newNote = {
      id: Date.now().toString(),
      title: 'Tutor Session Note',
      category: 'Medical Education',
      type: 'Chat Transcript',
      date: new Date().toLocaleDateString(),
      content: text
    };
    saveNote(newNote);
    alert("Saved to Learning Library!");
  };

  return (
    <ErrorBoundary>
      <div className="h-full flex flex-col gap-4 relative">
        <header className="flex justify-between items-center glass p-5 rounded-3xl border border-white/5 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center neon-border">
              <Brain className="text-primary" size={28} />
            </div>
            <div>
              <h3 className="font-black text-xl tracking-tight">HoloMed<span className="text-primary">Tutor</span></h3>
              <div className="flex items-center gap-2">
                 <span className="flex h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                 <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Local AI Active</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={clearChat}
              className="p-3 bg-white/5 hover:bg-red-500/10 text-muted hover:text-red-500 rounded-2xl transition-all border border-white/5"
              title="Clear Conversation"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 glass rounded-[2.5rem] border border-white/5 overflow-hidden flex flex-col relative shadow-2xl">
          <div className="absolute inset-0 hud-gradient pointer-events-none opacity-20" />
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
            {chatHistory.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6 animate-pulse">
                  <Bot size={48} className="text-primary" />
                </div>
                <h4 className="text-2xl font-black mb-2 italic">How can I assist your medical studies today?</h4>
                <p className="text-muted text-sm max-w-md">I have access to your current exploration context and can provide detailed anatomical or clinical explanations.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-12 w-full max-w-2xl">
                   {[
                     "Explain the blood supply of the femur",
                     "What are the clinical signs of a radial nerve injury?",
                     "Differentiate between Colles and Smith fractures",
                     "Review the ossification of the humerus"
                   ].map((q, i) => (
                     <button 
                        key={i}
                        onClick={() => handleSend(q)}
                        className="p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-xs font-bold text-left transition-all hover:translate-x-1 flex items-center gap-3"
                     >
                       <Sparkles size={14} className="text-primary" /> {q}
                     </button>
                   ))}
                </div>
              </div>
            )}

            {chatHistory.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                  msg.role === 'user' 
                    ? 'bg-accent/20 border-accent/20 text-accent' 
                    : 'bg-primary/20 border-primary/20 text-primary'
                }`}>
                  {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                
                <div className="flex flex-col gap-3 max-w-[85%]">
                  <div className={`p-5 rounded-3xl text-sm leading-relaxed shadow-xl relative group ${
                    msg.role === 'user' 
                      ? 'bg-primary/90 text-black font-semibold rounded-tr-none' 
                      : 'glass border border-white/10 text-foreground/90 rounded-tl-none bg-white/5'
                  }`}>
                    <div className="whitespace-pre-wrap">{msg.parts?.[0] || ""}</div>
                    
                    {msg.role === 'model' && msg.parts?.[0] && !msg.parts[0].includes("error") && (
                      <div className="absolute -bottom-10 left-0 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                         <button onClick={() => handleCopy(msg.parts[0])} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-muted hover:text-white transition-colors border border-white/5" title="Copy">
                           <Copy size={14} />
                         </button>
                         <button onClick={() => handleSave(msg.parts[0])} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-muted hover:text-white transition-colors border border-white/5" title="Save to Library">
                           <Save size={14} />
                         </button>
                      </div>
                    )}
                  </div>

                  {msg.role === 'model' && msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-2 px-2">
                      <span className="text-[10px] font-bold text-muted uppercase tracking-widest w-full mb-1 flex items-center gap-1">
                        <Info size={10} /> Reference Sources:
                      </span>
                      {msg.sources.map((source: string, si: number) => (
                        <span key={si} className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded text-muted">
                          {source}
                        </span>
                      ))}
                    </div>
                  )}

                  {msg.role === 'model' && msg.suggested_questions && msg.suggested_questions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2 px-2">
                      {msg.suggested_questions.map((sq: string, sqi: number) => (
                        <button 
                          key={sqi}
                          onClick={() => handleSend(sq)}
                          className="text-[10px] bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 px-3 py-1.5 rounded-full transition-colors font-bold flex items-center gap-1"
                        >
                          {sq} <ChevronRight size={10} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}

            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/20 text-primary flex items-center justify-center">
                  <Bot size={20} className="animate-pulse" />
                </div>
                <div className="flex flex-col gap-2 w-full max-w-[80%]">
                  <div className="h-4 w-3/4 bg-white/5 rounded-full animate-pulse" />
                  <div className="h-4 w-full bg-white/5 rounded-full animate-pulse" />
                  <div className="h-4 w-1/2 bg-white/5 rounded-full animate-pulse" />
                </div>
              </motion.div>
            )}

            {error && !isLoading && (
              <div className="flex flex-col items-center justify-center p-6 bg-red-500/5 rounded-3xl border border-red-500/20 max-w-md mx-auto text-center">
                 <XCircle className="text-red-500 mb-3" size={32} />
                 <h5 className="font-bold text-red-400 mb-1">System Error</h5>
                 <p className="text-xs text-muted mb-4">{error}</p>
                 <button 
                  onClick={() => handleSend(chatHistory[chatHistory.length-1]?.parts?.[0])}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-500 rounded-xl text-xs font-bold transition-all"
                 >
                   <RotateCcw size={14} /> Retry Request
                 </button>
              </div>
            )}
          </div>

          <div className="p-8 bg-black/20 border-t border-white/5">
            <div className="relative flex items-center max-w-5xl mx-auto">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask your clinical question..."
                className="w-full bg-white/5 border border-white/10 rounded-3xl py-5 px-8 focus:outline-none focus:border-primary transition-all text-sm pr-20"
                disabled={isLoading}
              />
              <div className="absolute right-3 flex items-center gap-2">
                {isLoading && (
                  <button 
                    onClick={() => abortControllerRef.current?.abort()}
                    className="p-3 text-muted hover:text-red-500 transition-colors"
                    title="Stop AI"
                  >
                    <XCircle size={20} />
                  </button>
                )}
                <button
                  onClick={() => handleSend()}
                  disabled={isLoading || !input.trim()}
                  className={`p-4 rounded-2xl transition-all ${
                    isLoading || !input.trim() 
                      ? 'bg-white/5 text-muted cursor-not-allowed' 
                      : 'bg-primary text-black hover:scale-105 shadow-lg shadow-primary/20'
                  }`}
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2 no-scrollbar max-w-5xl mx-auto">
              {['Explain this bone', 'Identify fractures', 'Clinical board review', 'Mnemonics', 'Surgical approach'].map((tag) => (
                <button 
                  key={tag}
                  onClick={() => handleSend(tag)}
                  className="whitespace-nowrap px-4 py-1.5 bg-white/5 hover:bg-primary/10 border border-white/5 hover:border-primary/30 rounded-full text-[10px] font-black uppercase tracking-widest text-muted hover:text-primary transition-all"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};
