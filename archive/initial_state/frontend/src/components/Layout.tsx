import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Box, 
  Activity, 
  MessageSquare, 
  FileText, 
  Settings,
  BrainCircuit,
  LogOut
} from 'lucide-react';
import { useStore } from '../store/useStore';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { isAnalyzing } = useStore();

  const navItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/' },
    { icon: <Box size={20} />, label: 'Anatomy', path: '/anatomy' },
    { icon: <Activity size={20} />, label: 'X-Ray Analysis', path: '/xray' },
    { icon: <MessageSquare size={20} />, label: 'AI Tutor', path: '/chat' },
    { icon: <FileText size={20} />, label: 'Notes', path: '/notes' },
    { icon: <Settings size={20} />, label: 'Settings', path: '/settings' },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r border-cyan-900/30 flex flex-col z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="p-2 bg-cyan-500/20 rounded-lg neon-glow">
            <BrainCircuit className="text-cyan-400" size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-wider text-neon text-cyan-400">HoloMedAI</h1>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300
                ${isActive 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}
              `}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 mt-auto border-t border-cyan-900/30">
          <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 transition-colors w-full">
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative flex flex-col overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="absolute top-0 right-0 w-[500px] height-[500px] bg-cyan-500/10 blur-[100px] rounded-full" />
          <div className="absolute bottom-0 left-0 w-[400px] height-[400px] bg-teal-500/10 blur-[100px] rounded-full" />
        </div>

        {/* Top Header */}
        <header className="h-16 glass-panel border-b border-cyan-900/30 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4">
            <div className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse" />
            <span className="text-sm text-slate-400 font-mono">SYSTEM STATUS: OPTIMAL</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-slate-500 uppercase tracking-widest">Active User</p>
              <p className="text-sm font-semibold text-slate-200">Dr. Pavan</p>
            </div>
            <div className="w-10 h-10 rounded-full border border-cyan-500/50 p-1">
               <div className="w-full h-full rounded-full bg-slate-800 flex items-center justify-center">
                  <BrainCircuit size={20} className="text-cyan-400" />
               </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <section className="flex-1 overflow-auto p-8 relative">
           {children}
        </section>

        {/* Scanning Overlay (if analyzing) */}
        {isAnalyzing && (
          <div className="absolute inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
            <div className="absolute inset-0 overflow-hidden">
               <div className="scanline" />
            </div>
            <div className="p-8 glass-panel border-cyan-500/50 rounded-xl neon-glow flex flex-col items-center gap-4">
               <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
               <span className="text-cyan-400 font-mono tracking-tighter animate-pulse">ANALYZING BIOMETRIC DATA...</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Layout;
