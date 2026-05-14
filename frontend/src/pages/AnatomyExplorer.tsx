import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SkeletonViewer } from '../components/SkeletonViewer';
import { useAppStore } from '../store';
import axios from 'axios';
import { 
  Info, Dna, Stethoscope, Activity, ChevronRight, BookOpen, HelpCircle, 
  AlertCircle, Search, RotateCcw, Download, BrainCircuit, Microscope, Zap, 
  Target, Waves, Award, Eye, EyeOff, Maximize, Layers, ShieldPlus
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const InfoCard = ({ title, icon: Icon, children, color = "primary", className = "" }: any) => (
  <div className={`glass p-5 rounded-2xl border border-white/5 relative overflow-hidden group ${className}`}>
    <div className={`absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity`}>
      <Icon size={40} />
    </div>
    <div className="flex items-center gap-2 mb-3">
      <div className={`p-1.5 rounded-lg bg-${color}/10 text-${color}`}>
        <Icon size={16} />
      </div>
      <h4 className="font-bold uppercase tracking-wider text-[10px]">{title}</h4>
    </div>
    <div className="text-sm text-foreground/80 leading-relaxed relative z-10">
      {children}
    </div>
  </div>
);

export const AnatomyExplorer = () => {
  const { 
    selectedBone, setSelectedBone, boneDetails, setBoneDetails,
    setIsQuizActive, saveNote, isImmersiveMode, setIsImmersiveMode,
    focusMode, setFocusMode, isolateMode, setIsolateMode,
    explodeMode, setExplodeMode, clinicalMode, setClinicalMode,
    showLabels, setShowLabels
  } = useAppStore();
  
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const supportedBones = [
    "Skull", "Mandible", "Clavicle", "Scapula", "Sternum", "Ribs", "Vertebrae", 
    "Sacrum", "Pelvis", "Humerus", "Radius", "Ulna", "Carpals", "Metacarpals", 
    "Phalanges", "Femur", "Patella", "Tibia", "Fibula", "Tarsals", "Metatarsals"
  ];

  const filteredBones = useMemo(() => 
    supportedBones.filter(b => b.toLowerCase().includes(searchQuery.toLowerCase())),
    [searchQuery]
  );

  useEffect(() => {
    if (selectedBone) {
      fetchBoneDetails(selectedBone);
    }
  }, [selectedBone]);

  const fetchBoneDetails = async (name: string) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/anatomy/${name}`);
      setBoneDetails(response.data);
      // Automatically save to library
      saveNote({
        id: Date.now().toString(),
        title: `${response.data.name} Deep-Dive`,
        date: new Date().toLocaleDateString(),
        category: response.data.region,
        type: 'Anatomy',
        content: response.data
      });
    } catch (error) {
      console.error("Error fetching bone details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadNotes = async () => {
    if (!boneDetails) return;
    try {
      const response = await axios.post(`${API_URL}/api/generate-notes`, boneDetails);
      const blob = new Blob([response.data.notes], { type: 'text/markdown' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${boneDetails.name}_Study_Notes.md`;
      a.click();
    } catch (err) {
      console.error("Failed to download notes:", err);
    }
  };

  return (
    <div className={`h-full flex gap-6 overflow-hidden ${isImmersiveMode ? 'fixed inset-0 z-50 bg-background p-6' : ''}`}>
      {/* Left: 3D View & Controls */}
      <div className="flex-1 flex flex-col gap-6 min-w-0 overflow-y-auto pr-2 custom-scrollbar pb-10">
        
        {/* Top Controls Bar */}
        <div className="flex items-center justify-between glass p-4 rounded-2xl border border-white/5">
           <div className="flex gap-2">
             <button 
               onClick={() => setIsImmersiveMode(!isImmersiveMode)}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${isImmersiveMode ? 'bg-primary text-black border-primary' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
             >
               <Maximize size={14} /> {isImmersiveMode ? 'Exit Immersive' : 'Start Exploring'}
             </button>
             <button 
               onClick={() => setFocusMode(!focusMode)}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${focusMode ? 'bg-accent text-white border-accent' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
               disabled={!selectedBone}
             >
               <Target size={14} /> Focus Bone
             </button>
             <button 
               onClick={() => setIsolateMode(!isolateMode)}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${isolateMode ? 'bg-blue-500 text-white border-blue-500' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
             >
               {isolateMode ? <EyeOff size={14} /> : <Eye size={14} />} Isolate
             </button>
             <button 
               onClick={() => setExplodeMode(!explodeMode)}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${explodeMode ? 'bg-purple-500 text-white border-purple-500' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
             >
               <Layers size={14} /> Explode View
             </button>
           </div>
           <div className="flex gap-2">
             <button 
               onClick={() => setClinicalMode(!clinicalMode)}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${clinicalMode ? 'bg-yellow-500 text-black border-yellow-500' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
             >
               <ShieldPlus size={14} /> Clinical Mode
             </button>
             <button 
               onClick={() => setShowLabels(!showLabels)}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${showLabels ? 'bg-white/20 border-white/30' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
             >
               Labels {showLabels ? 'ON' : 'OFF'}
             </button>
           </div>
        </div>

        <SkeletonViewer />
        
        <div className="grid grid-cols-3 gap-4">
          <InfoCard title="Study Mode" icon={BrainCircuit} color="accent">
            <p className="text-xs">Interactive spatial learning enabled. Neural mapping linked to clinical database.</p>
          </InfoCard>
          <InfoCard title="Anatomy Quiz" icon={HelpCircle} color="primary">
            <button 
              onClick={() => setIsQuizActive(true)}
              className="text-[10px] font-bold uppercase py-1 px-3 bg-primary text-black rounded-lg hover:scale-105 transition-transform"
            >
              Start Session
            </button>
          </InfoCard>
          <InfoCard title="Radiology" icon={Microscope} color="secondary">
            <p className="text-xs">Correlating {selectedBone || 'structures'} with radiographic markers.</p>
          </InfoCard>
        </div>
      </div>

      {/* Right: Detailed Panel */}
      <div className={`${isImmersiveMode ? 'w-[500px]' : 'w-[450px]'} flex flex-col gap-6 h-full transition-all`}>
        
        {/* Search & List Section */}
        <div className="flex flex-col gap-4 flex-shrink-0">
          <div className="glass p-4 rounded-2xl border border-white/10 flex items-center gap-3">
            <Search size={18} className="text-muted" />
            <input 
              type="text" 
              placeholder="Search anatomy database..." 
              className="bg-transparent border-none outline-none text-sm w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')}><RotateCcw size={14} className="text-muted" /></button>
            )}
          </div>

          <div className="glass p-4 rounded-2xl border border-white/5 max-h-[120px] overflow-y-auto custom-scrollbar">
            <div className="flex flex-wrap gap-2">
              {filteredBones.map(bone => (
                <button 
                  key={bone}
                  onClick={() => setSelectedBone(bone)}
                  className={`px-3 py-1 rounded-full text-[10px] border transition-all ${selectedBone === bone ? 'bg-primary text-black border-primary' : 'bg-white/5 hover:bg-primary/10 border-white/10 hover:border-primary/30'}`}
                >
                  {bone}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Details Section */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-10">
          <AnimatePresence mode="wait">
            {!selectedBone ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-8 glass rounded-3xl border border-white/5 border-dashed"
              >
                <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6 neon-border">
                  <Dna className="text-primary animate-pulse" size={40} />
                </div>
                <h3 className="text-xl font-bold mb-2">HoloMed Explorer</h3>
                <p className="text-muted text-sm max-w-xs leading-relaxed">Select a skeletal element in the 3D workspace or from the list to begin analysis.</p>
              </motion.div>
            ) : loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-8 glass rounded-3xl border border-white/5"
              >
                <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6" />
                <h3 className="text-xl font-bold mb-2 text-primary animate-pulse uppercase tracking-tighter">Syncing Database...</h3>
                <p className="text-muted text-sm">Retrieving high-fidelity data for {selectedBone}.</p>
              </motion.div>
            ) : boneDetails ? (
              <motion.div 
                key="details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Header */}
                <div className="glass p-6 rounded-3xl border border-primary/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Target size={120} />
                  </div>
                  <div className="flex justify-between items-start mb-4">
                     <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">Neural Profile</span>
                     <div className="flex gap-2">
                       <button onClick={handleDownloadNotes} className="text-muted hover:text-primary transition-colors p-2 bg-white/5 rounded-lg" title="Export Notes">
                          <Download size={14} />
                       </button>
                     </div>
                  </div>
                  <h2 className="text-4xl font-black mb-1 tracking-tight">{boneDetails.name}</h2>
                  <div className="flex items-center gap-3">
                     <p className="text-xs text-muted flex items-center gap-1 font-bold uppercase tracking-widest">
                       <Activity size={12} className="text-green-500" />
                       {boneDetails.region}
                     </p>
                  </div>
                </div>

                {/* Content Sections */}
                <InfoCard title="Overview" icon={Info}>
                  {boneDetails.overview}
                </InfoCard>

                <div className="glass p-4 rounded-2xl border border-white/5">
                   <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3">Function</h4>
                   <p className="text-xs text-muted leading-relaxed">{boneDetails.function}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="glass p-4 rounded-2xl border border-white/5">
                     <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3">Articulations</h4>
                     <ul className="space-y-1.5">
                       {boneDetails.articulations?.map((a: string, i: number) => (
                         <li key={i} className="text-xs text-muted flex items-start gap-2">
                           <div className="w-1.5 h-1.5 bg-accent rounded-full mt-1" />
                           {a}
                         </li>
                       ))}
                     </ul>
                   </div>
                   <div className="glass p-4 rounded-2xl border border-white/5">
                     <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3 flex items-center gap-2">
                        <Activity size={14} /> Landmarks
                     </h4>
                     <div className="flex flex-wrap gap-2">
                       {boneDetails.landmarks?.map((l: string, i: number) => (
                         <span key={i} className="px-2 py-1 bg-white/5 rounded-md text-[10px] border border-white/10 text-muted">{l}</span>
                       ))}
                     </div>
                   </div>
                </div>

                <div className="glass p-4 rounded-2xl border border-white/5">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3">Muscle Attachments</h4>
                  <div className="flex flex-wrap gap-2">
                    {boneDetails.muscle_attachments?.map((m: string, i: number) => (
                      <span key={i} className="px-2 py-1 bg-primary/5 rounded-md text-[10px] border border-primary/10 text-primary/80">{m}</span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="glass p-4 rounded-2xl border border-red-500/10">
                     <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-3 flex items-center gap-2">
                       <Waves size={14} /> Blood Supply
                     </h4>
                     <p className="text-xs text-muted leading-relaxed">{boneDetails.blood_supply}</p>
                   </div>
                   <div className="glass p-4 rounded-2xl border border-yellow-500/10">
                     <h4 className="text-[10px] font-bold uppercase tracking-widest text-yellow-400 mb-3 flex items-center gap-2">
                       <Zap size={14} /> Nerve Relations
                     </h4>
                     <p className="text-xs text-muted leading-relaxed">{boneDetails.nerve_relations}</p>
                   </div>
                </div>

                <div className="glass p-4 rounded-2xl border border-white/5">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3">Ossification</h4>
                  <p className="text-xs text-muted leading-relaxed">{boneDetails.ossification}</p>
                </div>

                <InfoCard title="Clinical Significance" icon={Stethoscope} color="accent">
                  {boneDetails.clinical_significance}
                </InfoCard>

                <div className="glass p-4 rounded-2xl border border-red-500/20 bg-red-500/5">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-3 flex items-center gap-2">
                    <AlertCircle size={14} /> Common Fractures
                  </h4>
                  <div className="space-y-2">
                    {boneDetails.common_fractures?.map((f: string, i: number) => (
                      <div key={i} className="text-xs p-2 bg-red-500/10 rounded-lg text-red-200">
                        {f}
                      </div>
                    ))}
                  </div>
                </div>

                {boneDetails.mnemonics && boneDetails.mnemonics.length > 0 && (
                  <div className="glass p-4 rounded-2xl border border-white/5 bg-white/5">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3">Mnemonics</h4>
                    <ul className="space-y-2">
                      {boneDetails.mnemonics.map((m: string, i: number) => (
                        <li key={i} className="text-xs text-muted font-mono bg-black/30 p-2 rounded">{m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="glass p-6 rounded-3xl border border-primary/20 bg-primary/5">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                    <HelpCircle size={14} /> Viva Questions
                  </h4>
                  <div className="space-y-4">
                    {boneDetails.viva_questions?.map((q: string, i: number) => (
                      <div key={i} className="p-3 bg-white/5 rounded-xl text-xs leading-relaxed border border-white/5">
                        <span className="text-primary font-bold mr-2">Q:</span> {q}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass p-6 rounded-2xl border border-white/5">
                  <h3 className="font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-widest text-primary">
                    <Zap size={16} /> High-Yield Facts
                  </h3>
                  <div className="space-y-3">
                    {boneDetails.key_facts?.map((fact: string, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                        <div className="mt-1 p-1 bg-primary/20 rounded text-primary">
                          <ChevronRight size={12} />
                        </div>
                        <p className="text-xs leading-relaxed">{fact}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
