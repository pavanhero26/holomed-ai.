import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Zap, Brain, Search, Clock, ArrowRight, TrendingUp,
  Image as ImageIcon, Activity, Microscope, PlayCircle, Server, HardDrive, Network, FileSearch
} from 'lucide-react';
import { useAppStore } from '../store';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const ActionButton = ({ icon: Icon, label, onClick, color }: any) => (
  <button 
    onClick={onClick}
    className={`flex items-center justify-center gap-2 p-4 bg-${color}/10 hover:bg-${color}/20 text-${color} rounded-2xl border border-${color}/20 hover:scale-[1.02] active:scale-[0.98] transition-all font-bold group`}
  >
    <Icon className="group-hover:scale-110 transition-transform" />
    {label}
  </button>
);

const HealthMetric = ({ label, status, icon: Icon, color }: any) => (
  <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
    <div className="flex items-center gap-3">
      <Icon className={`text-${color}`} size={16} />
      <span className="text-xs font-bold text-muted">{label}</span>
    </div>
    <span className={`text-[10px] font-mono font-bold text-${color} bg-${color}/10 px-2 py-1 rounded-md uppercase tracking-wider`}>
      {status}
    </span>
  </div>
);

export const Dashboard = () => {
  const navigate = useNavigate();
  const { 
    settings, 
    setSettings, 
    setSelectedBone,
    setIsQuizActive,
    setIsImmersiveMode,
    setFocusMode,
    savedNotes,
    weakAreas,
    setQuizMode,
    setIsSimulatorActive
  } = useAppStore();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [ping, setPing] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchSettings = async () => {
       const start = Date.now();
       try {
         const res = await axios.get(`${API_URL}/api/settings`);
         setSettings(res.data);
         setPing(Date.now() - start);
       } catch (e) {
         console.error("Failed to fetch settings");
       }
    };
    fetchSettings();
  }, []);

  const navigateToAnatomy = (bone: string | null = null) => {
    if (bone) {
      setSelectedBone(bone);
      setIsImmersiveMode(true);
      setFocusMode(true);
    }
    navigate('/anatomy');
  };

  const startQuiz = (mode: string = 'General', bone: string | null = null) => {
    setQuizMode(mode);
    if (bone) setSelectedBone(bone);
    setIsQuizActive(true);
  };

  const getGreeting = () => {
    const greetings = [
      "Welcome back, Future Clinician",
      "Welcome back, Medical Learner",
      "Welcome back, Anatomy Explorer",
      "Welcome back, Knowledge Seeker",
      "Ready to master human anatomy?",
      "Your medical learning workspace is ready"
    ];
    return greetings[currentTime.getHours() % greetings.length];
  };

  const anatomyNotes = savedNotes.filter(n => n.type === 'Anatomy');
  const xrayNotes = savedNotes.filter(n => n.type === 'X-ray');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-10"
    >
      {/* 1. HERO SECTION */}
      <div className="relative overflow-hidden glass rounded-[2.5rem] p-8 md:p-12 border border-primary/20">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[100px] -mr-40 -mt-40 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
               <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
               <p className="text-[10px] uppercase tracking-[0.3em] font-black text-primary">
                 {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
               </p>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">
              {getGreeting()}
            </h1>
            <p className="text-muted italic max-w-xl border-l-2 border-primary/30 pl-4 text-sm mb-2">
              "The good physician treats the disease; the great physician treats the patient who has the disease." — William Osler
            </p>
            <p className="text-primary font-bold text-sm">
              Daily Goal: Today is a great day to master the anatomy of the human body.
            </p>
          </div>
          <div className="flex gap-3">
             <div className="text-right">
               <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">Local AI Engine</p>
               <p className={`text-xl font-black ${settings?.api_key_detected ? 'text-green-400' : 'text-red-400'}`}>
                 {settings?.api_key_detected ? 'ONLINE' : 'OFFLINE'}
               </p>
             </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 relative z-10">
          <ActionButton icon={Brain} label="Explore Anatomy" onClick={() => navigateToAnatomy()} color="primary" />
          <ActionButton icon={Search} label="Upload X-Ray" onClick={() => navigate('/xray')} color="accent" />
          <ActionButton icon={Zap} label="Ask AI Tutor" onClick={() => navigate('/tutor')} color="purple-400" />
          <ActionButton icon={PlayCircle} label="Start Quiz" onClick={() => startQuiz()} color="green-400" />
          <ActionButton icon={FileSearch} label="Simplify Notes" onClick={() => navigate('/notes-simplifier')} color="red-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Column */}
        <div className="xl:col-span-2 space-y-8">
          
          {/* 2. LEARNING PROGRESS */}
          <div className="glass p-8 rounded-3xl border border-white/5">
            <h3 className="text-xl font-black mb-6 flex items-center gap-2">
              <TrendingUp className="text-primary" /> Training Progress
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
               <div className="flex flex-col gap-2">
                 <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Bones Mastered</span>
                 <p className="text-4xl font-black text-primary">{anatomyNotes.length}</p>
               </div>
               <div className="flex flex-col gap-2">
                 <span className="text-[10px] font-bold text-muted uppercase tracking-widest">X-Rays Analyzed</span>
                 <p className="text-4xl font-black text-accent">{xrayNotes.length}</p>
               </div>
               <div className="flex flex-col gap-2">
                 <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Quizzes Taken</span>
                 <p className="text-4xl font-black text-purple-400">0</p>
               </div>
               <div className="flex flex-col gap-2">
                 <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Clinical Points</span>
                 <p className="text-4xl font-black text-green-400">{(anatomyNotes.length + xrayNotes.length) * 50}</p>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {/* 3. BONE OF THE DAY */}
             <div className="glass p-6 rounded-3xl border border-white/5 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                 <Brain size={120} />
               </div>
               <span className="text-[10px] font-bold bg-primary/20 text-primary px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">Daily Focus</span>
               <h3 className="text-2xl font-black mb-2">Sphenoid Bone</h3>
               <p className="text-sm text-muted leading-relaxed mb-6 relative z-10">
                 The butterfly-shaped bone at the base of the skull. Houses the pituitary gland and provides pathways for multiple cranial nerves.
               </p>
               <button 
                 onClick={() => navigateToAnatomy('Skull')}
                 className="flex items-center gap-2 px-6 py-3 bg-primary text-black rounded-xl font-black hover:scale-105 transition-all text-xs uppercase tracking-widest shadow-lg shadow-primary/20 w-full justify-center"
               >
                 Immersive Study <ArrowRight size={14} />
               </button>
             </div>

             {/* 4. RADIOLOGY PEARL */}
             <div className="glass p-6 rounded-3xl border border-accent/20 bg-accent/5 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                 <ImageIcon size={120} />
               </div>
               <span className="text-[10px] font-bold bg-accent/20 text-accent px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">Radiology Pearl</span>
               <h3 className="text-2xl font-black mb-2">Silhouette Sign</h3>
               <p className="text-sm text-muted leading-relaxed mb-6 relative z-10">
                 Loss of the normal heart border indicates an adjacent pulmonary opacity. Check the right heart border for middle lobe pneumonia.
               </p>
               <button 
                 onClick={() => navigate('/xray')}
                 className="flex items-center gap-2 px-6 py-3 bg-accent text-black rounded-xl font-black hover:scale-105 transition-all text-xs uppercase tracking-widest shadow-lg shadow-accent/20 w-full justify-center"
               >
                 Open X-Ray Analyzer <ArrowRight size={14} />
               </button>
             </div>
          </div>

          {/* 6. RECENT STUDY ACTIVITY */}
          <div className="glass p-8 rounded-3xl border border-white/5">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black flex items-center gap-2">
                <Clock className="text-primary" /> Recent Activity
              </h3>
              <button onClick={() => navigate('/learning-notes')} className="text-xs font-bold text-muted hover:text-primary transition-colors">View Library</button>
            </div>
            {savedNotes.length > 0 ? (
              <div className="space-y-4">
                {savedNotes.slice(0, 3).map((note) => (
                  <div key={note.id} className="flex items-center gap-4 p-4 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-colors cursor-pointer" onClick={() => navigate('/learning-notes')}>
                    <div className="p-3 bg-primary/10 rounded-xl text-primary">
                      {note.type === 'Anatomy' ? <Brain size={20} /> : note.type === 'Simplification' ? <FileSearch size={20} /> : <Microscope size={20} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{note.title}</h4>
                      <p className="text-[10px] text-muted uppercase tracking-widest">{note.type} • {note.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted text-center py-6">No recent activity. Start exploring to build your library.</p>
            )}
          </div>

        </div>

        {/* Right Column */}
        <div className="space-y-8">
          
          {/* 10. SYSTEM HEALTH PANEL */}
          <div className="glass p-6 rounded-3xl border border-white/5 relative overflow-hidden">
            <h3 className="text-sm font-black mb-4 flex items-center gap-2 uppercase tracking-widest text-muted">
              <Server size={16} /> System Health
            </h3>
            <div className="space-y-2">
              <HealthMetric label="Backend API" status={ping > 0 ? `${ping}ms` : 'Checking...'} icon={Network} color="green-400" />
              <HealthMetric label="Local AI (Ollama)" status={settings?.api_key_detected ? 'Online' : 'Offline'} icon={Brain} color={settings?.api_key_detected ? 'green-400' : 'red-400'} />
              <HealthMetric label="Active Model" status={settings?.active_model || 'Unknown'} icon={HardDrive} color="primary" />
            </div>
          </div>

          {/* 5. CLINICAL REASONING SIMULATOR */}
          <div className="glass p-6 rounded-3xl border border-blue-500/20 bg-blue-500/5 relative">
             <div className="absolute -top-4 -right-4 w-24 h-24 bg-blue-500/20 blur-2xl rounded-full" />
             <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg"><Activity size={18} /></div>
                <h3 className="font-black text-lg">Clinical Simulator</h3>
             </div>
             <p className="text-sm text-foreground/80 mb-6 font-medium">Teach yourself to think like a clinician. Presenting symptoms, imaging, and expert reasoning.</p>
             <button 
               onClick={() => setIsSimulatorActive(true)}
               className="w-full py-3 bg-blue-500 hover:bg-blue-400 text-white rounded-xl font-bold transition-all text-xs uppercase tracking-widest shadow-lg shadow-blue-500/20"
             >
               Start Case Study
             </button>
          </div>

          {/* 8. RECOMMENDED NEXT TOPICS */}
          <div className="glass p-6 rounded-3xl border border-red-500/20 bg-red-500/5">
             <h3 className="text-sm font-black mb-4 flex items-center gap-2 uppercase tracking-widest text-red-400">
               <Brain size={16} /> Recommended Next Topics
             </h3>
             {weakAreas.length > 0 ? (
               <div className="flex flex-wrap gap-2">
                 {weakAreas.slice(0, 5).map((area: string, i: number) => (
                   <button 
                     key={i} 
                     onClick={() => navigateToAnatomy(area)}
                     className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-300 rounded-lg text-xs font-bold border border-red-500/20 transition-colors"
                   >
                     Study {area}
                   </button>
                 ))}
               </div>
             ) : (
               <div className="flex flex-wrap gap-2">
                 {['Scaphoid', 'Femur', 'Clavicle'].map((topic) => (
                   <button key={topic} onClick={() => navigateToAnatomy(topic)} className="px-3 py-1.5 bg-white/5 hover:bg-primary/10 border border-white/10 rounded-lg text-xs font-bold text-muted hover:text-primary transition-colors">
                     {topic}
                   </button>
                 ))}
               </div>
             )}
          </div>

          {/* 7. AI TUTOR SUGGESTIONS */}
          <div className="glass p-6 rounded-3xl border border-white/5">
             <h3 className="text-sm font-black mb-4 flex items-center gap-2 uppercase tracking-widest text-muted">
               <Zap size={16} /> Suggested Prompts
             </h3>
             <div className="space-y-2">
                {['Explain bone ossification', 'What is a Colles fracture?', 'How to read a chest x-ray'].map((prompt, i) => (
                   <button 
                    key={i}
                    onClick={() => navigate('/tutor')}
                    className="w-full text-left p-3 text-xs bg-white/5 hover:bg-primary/10 rounded-xl border border-white/5 hover:border-primary/20 transition-all text-muted hover:text-primary"
                   >
                     "{prompt}"
                   </button>
                ))}
             </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
};
