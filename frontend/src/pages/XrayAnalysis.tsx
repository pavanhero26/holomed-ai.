import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import axios from 'axios';
import { 
  Upload, 
  Image as ImageIcon, 
  Search, 
  FileText, 
  CheckCircle2, 
  AlertTriangle,
  Download,
  RotateCcw,
  Plus,
  Microscope,
  Stethoscope,
  Flag,
  Zap,
  HelpCircle,
  Activity,
  Award,
  XCircle,
  ChevronRight,
  ShieldCheck,
  Brain
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const XrayAnalysis = () => {
  const navigate = useNavigate();
  const { isAnalyzing, setIsAnalyzing, analysisResult, setAnalysisResult, saveNote } = useAppStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
      setAnalysisResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', selectedFile);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const response = await axios.post(`${API_URL}/api/xray/analyze`, formData, {
        signal: abortControllerRef.current.signal
      });
      setAnalysisResult(response.data);
      
      // Auto-save to library
      saveNote({
        id: `XRAY-${Date.now()}`,
        title: `Analysis: ${selectedFile.name}`,
        category: 'Radiology',
        type: 'X-Ray Interpretation',
        date: new Date().toLocaleDateString(),
        content: `### X-Ray Interpretation Report\n\n**Anatomy Identified:** ${response.data.anatomy_identified}\n\n**Findings:** ${response.data.findings}\n\n**Impression:** ${response.data.impression}\n\n**Differential Diagnosis:** ${response.data.differential_diagnosis.join(', ')}`
      });
    } catch (err: any) {
      if (axios.isCancel(err)) {
        console.log("Request cancelled");
        return;
      }
      setError(err.response?.data?.detail || err.message || "Failed to analyze X-ray");
    } finally {
      setIsAnalyzing(false);
      abortControllerRef.current = null;
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setAnalysisResult(null);
    setError(null);
  };

  const exportReport = async () => {
    if (!analysisResult) return;
    try {
      const response = await axios.post(`${API_URL}/api/export-pdf`, {
        title: `Radiology Report - ${selectedFile?.name || 'Scan'}`,
        content: analysisResult
      }, { responseType: 'blob' });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `HoloMed_Radiology_Report_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      console.error("Export failed:", err);
      alert("Failed to export PDF report.");
    }
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black tracking-tight mb-2">Neural <span className="text-primary">X-Ray</span> Analysis</h2>
          <p className="text-muted text-sm">Upload medical imaging for instant anatomical identification and educational interpretation.</p>
        </div>
        {analysisResult && (
          <div className="flex gap-3">
             <button onClick={handleReset} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all">
               <RotateCcw size={14} /> New Scan
             </button>
             <button onClick={exportReport} className="flex items-center gap-2 px-4 py-2 bg-primary text-black rounded-xl text-xs font-bold transition-all hover:scale-105 shadow-lg shadow-primary/20">
               <Download size={14} /> Export Report
             </button>
          </div>
        )}
      </header>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Left Side: Viewer */}
        <div className="flex-[1.2] glass rounded-[2.5rem] border border-white/5 relative overflow-hidden flex items-center justify-center bg-black/20 group">
          <div className="absolute inset-0 hud-gradient opacity-20 pointer-events-none" />
          
          <AnimatePresence mode="wait">
            {!previewUrl ? (
              <motion.div 
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-6"
              >
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 animate-pulse">
                  <Upload size={40} className="text-primary" />
                </div>
                <div className="text-center">
                  <h4 className="text-xl font-bold mb-2">Ready for Digital Acquisition</h4>
                  <p className="text-muted text-sm mb-6">Drop DICOM, JPG or PNG here</p>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="px-8 py-3 bg-primary text-black rounded-xl font-black tracking-widest text-xs uppercase hover:scale-105 transition-all shadow-xl shadow-primary/20"
                  >
                    Select Medical Scan
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="image/*"
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="preview"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative w-full h-full p-8 flex items-center justify-center"
              >
                <img 
                  src={previewUrl} 
                  alt="X-ray Preview" 
                  className="max-w-full max-h-full object-contain rounded-xl shadow-2xl border border-white/10"
                />
                
                {/* HUD Overlay Elements */}
                <div className="absolute top-12 left-12 p-4 border-l-2 border-t-2 border-primary/40 text-[10px] font-mono text-primary/60 uppercase tracking-[0.2em] pointer-events-none">
                  Acquisition: Dynamic<br/>
                  Resolution: 4096px<br/>
                  Sensor: Neural-H
                </div>
                <div className="absolute bottom-12 right-12 p-4 border-r-2 border-b-2 border-primary/40 text-[10px] font-mono text-primary/60 text-right pointer-events-none">
                  ID: {selectedFile?.name.substring(0, 8)}...<br/>
                  Depth: 16-BIT<br/>
                  Filters: Active
                </div>

                {isAnalyzing && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                     <div className="relative">
                        <div className="w-24 h-24 border-2 border-primary/20 rounded-full animate-ping" />
                        <div className="absolute inset-0 flex items-center justify-center">
                           <ImageIcon className="text-primary animate-pulse" size={32} />
                        </div>
                     </div>
                     <h4 className="text-xl font-black mt-8 mb-2 tracking-tight">Neural Processing...</h4>
                     <p className="text-primary/60 font-mono text-xs animate-pulse">Analyzing pixel density & morphological patterns</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {!analysisResult && previewUrl && !isAnalyzing && (
            <div className="absolute bottom-12 inset-x-0 flex justify-center z-10">
               <button 
                onClick={handleAnalyze}
                className="px-10 py-4 bg-primary text-black rounded-2xl font-black tracking-[0.2em] text-xs uppercase hover:scale-105 transition-all shadow-2xl shadow-primary/40 flex items-center gap-3 group"
               >
                 <Zap size={16} className="group-hover:animate-bounce" /> Start AI Interpretation
               </button>
            </div>
          )}
        </div>

        {/* Right Side: Analysis */}
        <div className="flex-1 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar pb-10">
          {!analysisResult && !error && (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 glass rounded-[2.5rem] border border-white/5 opacity-50">
               <Microscope size={48} className="text-muted mb-6" />
               <h4 className="text-lg font-bold mb-2">Awaiting Data</h4>
               <p className="text-muted text-sm max-w-[200px]">Interpretation results will populate after neural scan completion.</p>
            </div>
          )}

          {error && (
            <div className="p-8 bg-red-500/5 rounded-[2.5rem] border border-red-500/20 text-center">
               <AlertTriangle className="text-red-500 mx-auto mb-4" size={40} />
               <h4 className="text-xl font-bold text-red-400 mb-2">Neural Link Failure</h4>
               <p className="text-muted text-sm mb-6">{error}</p>
               <button onClick={handleAnalyze} className="px-6 py-2 bg-red-500/20 text-red-500 rounded-xl font-bold text-xs hover:bg-red-500/30 transition-all">
                 Retry Connection
               </button>
            </div>
          )}

          {analysisResult && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {/* Primary Findings */}
              <div className="glass p-8 rounded-[2.5rem] border border-primary/20 relative overflow-hidden bg-primary/[0.02]">
                <div className="absolute top-0 right-0 p-6 opacity-10">
                   <ShieldCheck size={100} />
                </div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-primary/20 rounded-lg text-primary">
                    <CheckCircle2 size={20} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Interpretation Summary</span>
                </div>
                <h3 className="text-3xl font-black mb-4 leading-tight">{analysisResult.anatomy_identified}</h3>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 mb-6">
                  <p className="text-muted text-sm leading-relaxed italic">"{analysisResult.impression}"</p>
                </div>
                
                <div className="flex items-center gap-2">
                   <Activity size={14} className="text-primary" />
                   <span className="text-xs font-bold">Confidence Index: <span className="text-primary">89.2%</span></span>
                </div>
              </div>

              {/* Detailed Findings */}
              <div className="glass p-8 rounded-[2.5rem] border border-white/5">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted mb-6 flex items-center gap-2">
                  <Search size={14} className="text-accent" /> Radiographic Findings
                </h4>
                <p className="text-sm text-foreground/80 leading-relaxed mb-6">
                  {analysisResult.findings}
                </p>
                <div className="grid grid-cols-2 gap-4">
                   <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <div className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">Anatomical Region</div>
                      <div className="text-sm font-bold">{analysisResult.anatomy_identified}</div>
                   </div>
                   <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <div className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">Pathology Focus</div>
                      <div className="text-sm font-bold text-primary">Skeletal</div>
                   </div>
                </div>
              </div>

              {/* Differential Diagnosis */}
              <div className="glass p-8 rounded-[2.5rem] border border-white/5">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted mb-6 flex items-center gap-2">
                  <Flag size={14} className="text-red-400" /> Differential Diagnosis
                </h4>
                <div className="space-y-3">
                  {analysisResult.differential_diagnosis.map((dx: string, i: number) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 group hover:border-primary/30 transition-all">
                      <span className="text-sm font-bold">{dx}</span>
                      <ChevronRight size={14} className="text-muted group-hover:text-primary transition-colors" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Educational Note */}
              <div className="bg-primary/10 border border-primary/20 p-8 rounded-[2.5rem] relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12">
                   <Award size={80} />
                </div>
                <div className="flex items-center gap-3 mb-4">
                   <Brain className="text-primary" size={24} />
                   <h5 className="font-bold">Educational Insight</h5>
                </div>
                <p className="text-xs text-primary-foreground/70 leading-relaxed relative z-10">
                  This analysis is intended for medical education. When evaluating this region, always consider the patient's clinical history and compare with orthogonal views for definitive diagnosis.
                </p>
              </div>
              
              <div className="flex gap-4">
                 <button 
                  onClick={() => navigate('/tutor')}
                  className="flex-1 py-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                 >
                   <HelpCircle size={14} /> Discuss with AI Tutor
                 </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
