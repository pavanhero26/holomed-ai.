import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, ShieldCheck, Zap, Server, Globe, Key } from 'lucide-react';
import axios from 'axios';
import { useAppStore } from '../store';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const Settings = () => {
  const { settings, setSettings } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/settings`);
        setSettings(response.data);
      } catch (e) {
        console.error("Failed to fetch settings");
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [setSettings]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-4xl"
    >
      <header>
        <h2 className="text-4xl font-black tracking-tight mb-2">System <span className="text-primary">Settings</span></h2>
        <p className="text-muted">Configure your HoloMedAI environment and neural engine.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass p-8 rounded-3xl border border-white/5 space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-5">
             <Server size={80} />
          </div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Globe size={20} className="text-primary" />
            Core Connectivity
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
              <span className="text-sm font-medium">Backend Status</span>
              <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                settings?.backend_status === 'Operational' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
              }`}>
                {loading ? 'Checking...' : settings?.backend_status || 'Offline'}
              </span>
            </div>
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
              <span className="text-sm font-medium">Local AI engine (Ollama)</span>
              <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                settings?.api_key_detected ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'
              }`}>
                {loading ? 'Checking...' : settings?.api_key_detected ? 'Healthy' : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>

        <div className="glass p-8 rounded-3xl border border-white/5 space-y-6 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-6 opacity-5">
             <Zap size={80} />
          </div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <ShieldCheck size={20} className="text-accent" />
            Model Intelligence
          </h3>
          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted block mb-2">Active LLM</label>
              <div className="text-sm font-mono text-primary">{settings?.active_model || 'Loading...'}</div>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted block mb-2">Inference Engine</label>
              <div className="text-[10px] font-mono text-muted uppercase tracking-widest">{settings?.analysis_mode || 'Loading...'}</div>
            </div>
          </div>
        </div>
      </div>
      
      {!settings?.api_key_detected && !loading && (
        <div className="bg-yellow-500/5 border border-yellow-500/20 p-8 rounded-3xl flex gap-6 items-start">
          <div className="p-4 bg-yellow-500/10 rounded-2xl text-yellow-500">
            <Key size={32} />
          </div>
          <div>
            <h4 className="text-xl font-bold text-yellow-500 mb-2">Local Mode Active</h4>
            <p className="text-sm text-yellow-200/60 leading-relaxed max-w-2xl">
              HoloMedAI is currently running in local-first mode. If Ollama is not responding, ensure it is installed and the <code className="bg-yellow-500/20 px-2 py-0.5 rounded font-mono text-yellow-200">llama3.1:8b</code> model is pulled.
            </p>
          </div>
        </div>
      )}

      <div className="glass p-8 rounded-3xl border border-white/5">
         <h3 className="text-lg font-bold mb-6">Environment Diagnostics</h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1">
               <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Vite Version</span>
               <p className="text-sm">4.x (Standard)</p>
            </div>
            <div className="space-y-1">
               <span className="text-[10px] font-bold uppercase tracking-widest text-muted">FastAPI Core</span>
               <p className="text-sm">0.100.x</p>
            </div>
            <div className="space-y-1">
               <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Tailwind Engine</span>
               <p className="text-sm">v4.0 (Modern)</p>
            </div>
         </div>
      </div>
    </motion.div>
  );
};
