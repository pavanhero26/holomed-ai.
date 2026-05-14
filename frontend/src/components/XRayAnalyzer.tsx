import React, { useState } from 'react';
import axios from 'axios';
import { Upload, FileText, CheckCircle2, AlertCircle, Download, Share2, ZoomIn } from 'lucide-react';
import { useStore } from '../store/useStore';

const XRayAnalyzer = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const { analysisResult, setAnalysisResult, isAnalyzing, setAnalyzing } = useStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setAnalysisResult(null); // Clear previous
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setAnalyzing(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('http://localhost:8000/analyze-xray', formData);
      setAnalysisResult(res.data);
    } catch (err) {
      console.error(err);
      alert('Analysis failed. Please check backend connection and API key.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleExportPDF = async () => {
    if (!analysisResult) return;
    try {
        const res = await axios.post('http://localhost:8000/export-pdf', analysisResult);
        window.open(`http://localhost:8000${res.data.pdf_url}`, '_blank');
    } catch (err) {
        console.error(err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-3xl font-bold text-white mb-2">AI X-Ray Analysis</h2>
           <p className="text-slate-400">Upload radiographic imagery for automated clinical insight and educational breakdown.</p>
        </div>
        <div className="flex gap-3">
           <button 
             onClick={handleExportPDF}
             disabled={!analysisResult}
             className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-slate-300 rounded-lg border border-slate-700 hover:bg-slate-700 disabled:opacity-50 transition-all"
           >
             <Download size={18} />
             Export PDF
           </button>
           <button className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]">
             <Share2 size={18} />
             Share Case
           </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left: Upload & Preview */}
        <div className="col-span-5 space-y-6">
          <div className={`
            glass-panel rounded-2xl p-8 border-2 border-dashed transition-all
            ${preview ? 'border-cyan-500/30' : 'border-slate-800 hover:border-cyan-500/30'}
            flex flex-col items-center justify-center min-h-[400px] text-center
          `}>
            {!preview ? (
              <>
                <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mb-6 neon-glow">
                  <Upload className="text-cyan-400" size={32} />
                </div>
                <h3 className="text-lg font-semibold text-slate-200 mb-2">Select X-Ray Image</h3>
                <p className="text-slate-500 text-sm mb-6 px-12">
                  Drop your DICOM, JPG, or PNG files here for instant analysis.
                </p>
                <label className="px-6 py-3 bg-cyan-600 text-white rounded-xl cursor-pointer hover:bg-cyan-500 transition-all">
                  Browse Files
                  <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                </label>
              </>
            ) : (
              <div className="relative group w-full h-full flex items-center justify-center">
                <img src={preview} alt="X-Ray Preview" className="max-h-[500px] rounded-lg shadow-2xl" />
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20">
                        <ZoomIn size={24} />
                    </button>
                    <label className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 cursor-pointer">
                        <Upload size={24} />
                        <input type="file" className="hidden" onChange={handleFileChange} />
                    </label>
                </div>
              </div>
            )}
          </div>

          {preview && !analysisResult && (
            <button 
              onClick={handleUpload}
              disabled={isAnalyzing}
              className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-900/20 flex items-center justify-center gap-3 transition-all animate-pulse"
            >
              {isAnalyzing ? 'Processing...' : 'Run AI Analysis'}
            </button>
          )}
        </div>

        {/* Right: Results */}
        <div className="col-span-7 space-y-6">
          {analysisResult ? (
            <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
               {/* Metrics Grid */}
               <div className="grid grid-cols-3 gap-4">
                  <div className="glass-panel p-4 rounded-xl border-l-4 border-cyan-500">
                     <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Anatomy</p>
                     <p className="text-lg font-bold text-slate-200">{analysisResult.analysis.anatomy}</p>
                  </div>
                  <div className="glass-panel p-4 rounded-xl border-l-4 border-teal-500">
                     <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Confidence</p>
                     <p className="text-lg font-bold text-slate-200">{(analysisResult.analysis.confidence * 100).toFixed(1)}%</p>
                  </div>
                  <div className="glass-panel p-4 rounded-xl border-l-4 border-amber-500">
                     <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Study Type</p>
                     <p className="text-lg font-bold text-slate-200">{analysisResult.analysis.study_type}</p>
                  </div>
               </div>

               {/* Findings */}
               <div className="glass-panel p-6 rounded-2xl border border-cyan-900/30">
                  <div className="flex items-center gap-2 mb-4 text-cyan-400">
                     <CheckCircle2 size={20} />
                     <h3 className="font-bold uppercase tracking-wider">Clinical Findings</h3>
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    {analysisResult.analysis.findings}
                  </p>
               </div>

               {/* Comparison */}
               <div className="grid grid-cols-2 gap-6">
                  <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800">
                     <h4 className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-widest">Normal Presentation</h4>
                     <p className="text-sm text-slate-400">{analysisResult.analysis.normal_vs_abnormal.normal}</p>
                  </div>
                  <div className="p-5 rounded-2xl bg-red-950/10 border border-red-900/20">
                     <h4 className="text-xs font-bold text-red-500/70 mb-3 uppercase tracking-widest">Abnormal findings</h4>
                     <p className="text-sm text-slate-400">{analysisResult.analysis.normal_vs_abnormal.abnormal}</p>
                  </div>
               </div>

               {/* How to Read */}
               <div className="glass-panel p-6 rounded-2xl border border-cyan-900/30">
                  <h3 className="text-sm font-bold text-slate-400 mb-4 uppercase tracking-[0.2em]">Step-by-Step Interpretation</h3>
                  <div className="space-y-3">
                    {analysisResult.analysis.how_to_read.map((step, i) => (
                      <div key={i} className="flex gap-4 items-start">
                        <span className="w-6 h-6 rounded-full bg-cyan-900/50 text-cyan-400 flex items-center justify-center text-xs font-bold shrink-0 border border-cyan-500/20">
                          {i + 1}
                        </span>
                        <p className="text-sm text-slate-300">{step}</p>
                      </div>
                    ))}
                  </div>
               </div>
            </div>
          ) : (
            <div className="glass-panel h-full rounded-2xl p-12 flex flex-col items-center justify-center text-center opacity-60">
               <FileText size={48} className="text-slate-700 mb-4" />
               <h3 className="text-xl font-semibold text-slate-500 mb-2">No Analysis Results</h3>
               <p className="text-slate-600 max-w-sm">
                 Complete the upload and run the AI engine to view radiographic insights.
               </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default XRayAnalyzer;
