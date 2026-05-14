import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../store';
import { ErrorBoundary } from '../components/ErrorBoundary';
import axios from 'axios';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  Loader2, 
  Download, 
  ChevronRight, 
  Brain, 
  Zap, 
  BookOpen, 
  HelpCircle,
  Lightbulb,
  Layout,
  Plus
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const NotesSimplifier = () => {
  const { saveNote } = useAppStore();
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<any | null>(null);
  const [activeTab, setActiveTabLocal] = useState('explanation');

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleProcess = async () => {
    if (!file && !pastedText.trim()) return;

    setIsProcessing(true);
    setProgress(10);
    setResult(null);

    const formData = new FormData();
    if (file) {
      formData.append('file', file);
    } else {
      formData.append('text', pastedText);
    }

    try {
      const interval = setInterval(() => {
        setProgress(prev => (prev < 90 ? prev + 10 : prev));
      }, 3000);

      const response = await axios.post(`${API_URL}/api/notes/simplify`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000 // 5 minutes as requested
      });

      clearInterval(interval);
      setProgress(100);
      setResult(response.data);
      
      saveNote({
        id: response.data.id || `NOTE-${Date.now()}`,
        title: response.data.title,
        category: 'Notes Simplifier',
        type: 'Simplification',
        date: new Date().toLocaleDateString(),
        content: response.data
      });

    } catch (err: any) {
      console.error("Processing failed:", err);
      const msg = err.response?.data?.detail?.error || err.message || "Failed to simplify notes.";
      alert(`Simplification failed: ${msg}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const exportToPDF = async () => {
    if (!result) return;
    try {
      const response = await axios.post(`${API_URL}/api/export-pdf`, {
        title: result.title,
        content: result
      }, { responseType: 'blob' });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${result.title.replace(/\s+/g, '_')}_Study_Aid.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      console.error("Export failed:", err);
      alert("Failed to export PDF.");
    }
  };

  const renderTabContent = () => {
    if (!result) return null;

    switch (activeTab) {
      case 'explanation':
        return (
          <div className="space-y-6">
            <div className="glass p-8 rounded-3xl border border-white/5">
              <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                <Lightbulb className="text-primary" /> Simple Explanation
              </h3>
              <p className="text-muted leading-relaxed whitespace-pre-wrap">{result.simple_explanation}</p>
            </div>
            <div className="glass p-8 rounded-3xl border border-white/5">
              <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                <Layout className="text-accent" /> Flowchart
              </h3>
              <div className="flex flex-col items-center gap-2 py-8">
                 {(result.flowchart || "").split('↓').map((step: string, i: number, arr: any[]) => (
                   <React.Fragment key={i}>
                     <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold min-w-[200px] text-center shadow-lg">
                       {step.trim()}
                     </div>
                     {i < arr.length - 1 && <ChevronRight className="rotate-90 text-primary opacity-50" size={24} />}
                   </React.Fragment>
                 ))}
              </div>
            </div>
          </div>
        );
      case 'concepts':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass p-8 rounded-3xl border border-white/5">
              <h3 className="text-xl font-black mb-4">Key Concepts</h3>
              <ul className="space-y-3">
                {(result.key_concepts || []).map((c: string, i: number) => (
                  <li key={i} className="flex gap-3 text-sm text-muted">
                    <CheckCircle size={16} className="text-primary shrink-0" /> {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass p-8 rounded-3xl border border-white/5">
              <h3 className="text-xl font-black mb-4">Memory Aids & Mnemonics</h3>
              <div className="space-y-4">
                {(result.mnemonics || []).map((m: string, i: number) => (
                  <div key={i} className="p-4 bg-primary/5 border border-primary/20 rounded-2xl">
                    <p className="text-sm font-black text-primary">{m}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'summary':
        return (
          <div className="glass p-8 rounded-3xl border border-white/5">
            <h3 className="text-xl font-black mb-4 flex items-center gap-2">
              <BookOpen className="text-primary" /> Study Summary
            </h3>
            <div className="prose prose-invert max-w-none">
               <p className="text-muted leading-relaxed whitespace-pre-wrap">{result.summary}</p>
            </div>
          </div>
        );
      case 'exam':
        return (
          <div className="space-y-6">
            <div className="glass p-8 rounded-3xl border border-white/5">
              <h3 className="text-xl font-black mb-4">Viva Questions</h3>
              <div className="space-y-4">
                {(result.viva_questions || []).map((v: string, i: number) => (
                  <div key={i} className="flex gap-4 p-3 bg-white/5 rounded-xl">
                    <HelpCircle size={16} className="text-accent shrink-0 mt-1" />
                    <p className="text-sm text-muted">{v}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="glass p-8 rounded-3xl border border-white/5">
              <h3 className="text-xl font-black mb-6">Medical MCQs</h3>
              <div className="space-y-8">
                {(result.mcqs || []).map((q: any, i: number) => (
                  <div key={i} className="space-y-4">
                    <p className="font-bold text-sm">{i + 1}. {q.question}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(q.options || []).map((opt: string, j: number) => (
                        <div key={j} className="p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-muted">
                          {opt}
                        </div>
                      ))}
                    </div>
                    <p className="text-[10px] text-primary font-black uppercase tracking-widest">Correct Answer: {q.answer || q.correct_answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <ErrorBoundary>
      <div className="h-full flex flex-col gap-6">
        <header className="flex justify-between items-center glass p-6 rounded-3xl border border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-500/20 rounded-2xl flex items-center justify-center neon-border">
              <FileText className="text-red-500" size={28} />
            </div>
            <div>
              <h3 className="font-black text-xl tracking-tight">SmartNotes<span className="text-red-500">Simplifier</span></h3>
              <p className="text-[10px] font-bold text-muted uppercase tracking-widest">AI Study Aid Generator</p>
            </div>
          </div>
        </header>

        {!result && (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="max-w-3xl w-full space-y-8">
              <div className="text-center space-y-4">
                <h2 className="text-4xl font-black tracking-tight">Convert Dense Notes into <span className="text-primary">Mastery</span></h2>
                <p className="text-muted">Upload your medical PDFs or paste complex text for instant simplification and test prep.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass p-8 rounded-[2.5rem] border border-white/5 border-dashed relative group hover:border-primary/50 transition-all flex flex-col items-center justify-center text-center cursor-pointer min-h-[300px]">
                  <input type="file" onChange={onFileChange} className="absolute inset-0 opacity-0 cursor-pointer" accept=".pdf,.docx,.txt" />
                  <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Upload className="text-primary" size={40} />
                  </div>
                  {file ? <p className="text-primary font-bold">{file.name}</p> : <div><p className="font-black text-xl mb-1">Upload File</p><p className="text-xs text-muted uppercase tracking-widest">PDF, DOCX, or TXT</p></div>}
                </div>
                <div className="glass p-8 rounded-[2.5rem] border border-white/5 relative flex flex-col">
                  <h4 className="font-black text-xl mb-4 flex items-center gap-2"><Zap className="text-accent" size={20} /> Paste Text</h4>
                  <textarea value={pastedText} onChange={(e) => setPastedText(e.target.value)} placeholder="Paste clinical notes here..." className="flex-1 bg-black/20 border border-white/10 rounded-2xl p-4 text-sm focus:outline-none focus:border-accent transition-all resize-none custom-scrollbar" />
                </div>
              </div>

              <button onClick={handleProcess} disabled={isProcessing || (!file && !pastedText.trim())} className="w-full py-5 bg-primary text-black font-black text-lg rounded-3xl hover:scale-[1.01] transition-all shadow-2xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-3">
                {isProcessing ? <><Loader2 className="animate-spin" /> Processing... {progress}%</> : <><Brain /> Generate Study Aids</>}
              </button>
            </div>
          </div>
        )}

        {result && (
          <div className="flex-1 flex flex-col gap-6 overflow-hidden">
            <div className="flex items-center justify-between glass p-4 rounded-2xl border border-white/5">
              <div className="flex gap-2">
                {[
                  { id: 'explanation', label: 'Simplification', icon: Lightbulb },
                  { id: 'concepts', label: 'Concepts', icon: Brain },
                  { id: 'summary', label: 'Summary', icon: BookOpen },
                  { id: 'exam', label: 'Exam Prep', icon: Zap }
                ].map((t) => (
                  <button key={t.id} onClick={() => setActiveTabLocal(t.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === t.id ? 'bg-primary text-black' : 'bg-white/5 text-muted hover:bg-white/10'}`}>
                    <t.icon size={14} /> {t.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                 <button onClick={() => setResult(null)} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-muted transition-colors"><Plus size={18} /></button>
                 <button 
                  onClick={exportToPDF}
                  className="p-2 bg-primary/10 text-primary border border-primary/20 rounded-lg hover:bg-primary/20 transition-all"
                  title="Export to PDF"
                 >
                   <Download size={18} />
                 </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10">
              <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-6xl mx-auto">
                {renderTabContent()}
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};
