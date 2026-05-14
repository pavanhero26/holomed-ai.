import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { useStore } from '../store/useStore';
import SkeletonModel from './SkeletonModel';
import axios from 'axios';
import { Search, Info, Bone as BoneIcon, Activity, AlertCircle } from 'lucide-react';

const AnatomyExplorer = () => {
  const { selectedBone, boneData, setBoneData } = useStore();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedBone) {
      setLoading(true);
      axios.get(`http://localhost:8000/bones/${selectedBone}`)
        .then(res => setBoneData(res.data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [selectedBone, setBoneData]);

  return (
    <div className="flex h-full gap-6">
      {/* 3D Viewport */}
      <div className="flex-1 glass-panel rounded-2xl relative overflow-hidden hud-border">
        <div className="absolute top-4 left-4 z-10">
          <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-cyan-500/30">
            <Search size={16} className="text-cyan-400" />
            <input 
              type="text" 
              placeholder="Search anatomy..." 
              className="bg-transparent border-none outline-none text-sm text-slate-200 w-48"
            />
          </div>
        </div>

        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[0, 1.5, 5]} />
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          
          <React.Suspense fallback={null}>
            <SkeletonModel />
            <Environment preset="city" />
            <ContactShadows position={[0, -0.5, 0]} opacity={0.4} scale={10} blur={2} far={4} />
          </React.Suspense>
          
          <OrbitControls enablePan={true} enableZoom={true} />
        </Canvas>

        <div className="absolute bottom-4 right-4 flex flex-col gap-2">
            <button className="p-2 glass-panel hover:bg-cyan-500/20 text-cyan-400 rounded-lg border border-cyan-500/30 transition-all">
                Reset View
            </button>
            <button className="p-2 glass-panel hover:bg-cyan-500/20 text-cyan-400 rounded-lg border border-cyan-500/30 transition-all">
                Isolate
            </button>
        </div>
      </div>

      {/* Info Panel */}
      <div className="w-96 flex flex-col gap-4">
        {boneData ? (
          <div className="glass-panel rounded-2xl p-6 flex-1 overflow-auto border border-cyan-900/30 animate-in fade-in slide-in-from-right duration-500">
            <div className="flex items-center gap-3 mb-6">
               <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">
                  <BoneIcon size={24} />
               </div>
               <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">{boneData.name}</h2>
                  <span className="text-xs uppercase tracking-widest text-cyan-500 font-bold">{boneData.region}</span>
               </div>
            </div>

            <div className="space-y-6 text-sm text-slate-300">
               <section>
                  <h3 className="text-cyan-400 font-semibold mb-2 flex items-center gap-2">
                     <Info size={16} /> OVERVIEW
                  </h3>
                  <p className="leading-relaxed bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                    {boneData.overview}
                  </p>
               </section>

               <section>
                  <h3 className="text-cyan-400 font-semibold mb-2">CLINICAL SIGNIFICANCE</h3>
                  <p className="leading-relaxed text-slate-400">
                    {boneData.clinical_significance}
                  </p>
               </section>

               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-800/40 p-3 rounded-xl border border-cyan-900/20">
                     <h4 className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Nerve Relation</h4>
                     <p className="text-xs text-slate-200">{boneData.nerve_relations}</p>
                  </div>
                  <div className="bg-slate-800/40 p-3 rounded-xl border border-cyan-900/20">
                     <h4 className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Blood Supply</h4>
                     <p className="text-xs text-slate-200">{boneData.blood_supply}</p>
                  </div>
               </div>

               <section>
                  <h3 className="text-teal-400 font-semibold mb-2 flex items-center gap-2">
                     <Activity size={16} /> IMAGING APPEARANCE
                  </h3>
                  <div className="p-3 bg-teal-900/10 rounded-lg border border-teal-500/20 text-slate-400 italic">
                    "{boneData.imaging_appearance}"
                  </div>
               </section>

               <div className="pt-4 border-t border-slate-800">
                  <h4 className="text-xs font-bold text-slate-500 mb-2 uppercase">Key Facts</h4>
                  <ul className="space-y-1">
                    {boneData.key_facts.map((fact, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-400">
                        <span className="text-cyan-500">•</span> {fact}
                      </li>
                    ))}
                  </ul>
               </div>
            </div>
          </div>
        ) : (
          <div className="glass-panel rounded-2xl p-8 flex-1 flex flex-col items-center justify-center text-center border border-cyan-900/20">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 border border-slate-700 animate-pulse">
               <AlertCircle className="text-slate-600" size={32} />
            </div>
            <h3 className="text-slate-300 font-semibold mb-2">Select a Bone</h3>
            <p className="text-slate-500 text-sm">
              Interact with the 3D model to explore detailed anatomical and clinical information.
            </p>
          </div>
        )}

        {/* Quick Actions Card */}
        <div className="glass-panel rounded-2xl p-4 border border-cyan-900/30">
            <h4 className="text-[10px] font-bold text-cyan-500 uppercase tracking-[0.2em] mb-3">Resources</h4>
            <div className="grid grid-cols-2 gap-2">
               <button className="text-[10px] py-2 bg-slate-800/50 hover:bg-slate-800 rounded border border-slate-700 text-slate-300 transition-colors">
                  VIVA QUESTIONS
               </button>
               <button className="text-[10px] py-2 bg-slate-800/50 hover:bg-slate-800 rounded border border-slate-700 text-slate-300 transition-colors">
                  MNEMONICS
               </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AnatomyExplorer;
