import React from 'react';
import { 
  BarChart3, 
  Clock, 
  Activity, 
  ShieldCheck, 
  Zap, 
  PlusCircle, 
  BookMarked
} from 'lucide-react';
import { useStore } from '../store/useStore';

const StatCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <div className="glass-panel p-6 rounded-2xl border border-cyan-900/20 relative overflow-hidden group">
    <div className={`absolute top-0 right-0 w-24 h-24 bg-${color}-500/5 blur-3xl rounded-full -mr-12 -mt-12 transition-all group-hover:scale-150`} />
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 bg-${color}-500/10 rounded-xl text-${color}-400`}>
        <Icon size={24} />
      </div>
      <span className={`text-[10px] font-bold px-2 py-1 rounded bg-${color}-500/10 text-${color}-400 border border-${color}-500/20 uppercase tracking-widest`}>
        {trend}
      </span>
    </div>
    <p className="text-sm text-slate-500 font-medium mb-1 uppercase tracking-wider">{title}</p>
    <p className="text-3xl font-bold text-slate-100">{value}</p>
  </div>
);

const Dashboard = () => {
  const { analysisResult } = useStore();

  const stats = [
    { title: 'Total Analyses', value: '1,284', icon: BarChart3, trend: '+12%', color: 'cyan' },
    { title: 'Bones Explored', value: '206', icon: Activity, trend: '98%', color: 'teal' },
    { title: 'AI Accuracy', value: '99.2%', icon: ShieldCheck, trend: 'stable', color: 'indigo' },
    { title: 'System Load', value: '14ms', icon: Zap, trend: 'optimal', color: 'amber' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-1000">
      <div>
        <h2 className="text-4xl font-black text-white tracking-tighter mb-2">DASHBOARD</h2>
        <p className="text-slate-500 font-mono text-xs tracking-[0.3em]">HOLO-OS V2.5 // CORE DIAGNOSTICS ACTIVE</p>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Recent Activity */}
        <div className="col-span-8 glass-panel rounded-3xl p-8 border border-cyan-900/20">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold text-slate-200 flex items-center gap-3">
               <Clock className="text-cyan-500" />
               RECENT RADIOLOGY STUDIES
            </h3>
            <button className="text-xs text-cyan-400 hover:underline uppercase tracking-widest font-bold">View Archive</button>
          </div>

          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-900/40 rounded-xl border border-slate-800/50 hover:border-cyan-500/30 transition-all cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                     <Activity className="text-slate-500 group-hover:text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-200">Study #{8492 + i}</p>
                    <p className="text-[10px] text-slate-500 uppercase">Femur • AP Lateral • 2h ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xs font-bold text-teal-500">COMPLETE</p>
                    <p className="text-[10px] text-slate-600">95% Conf.</p>
                  </div>
                  <div className="h-8 w-[1px] bg-slate-800" />
                  <button className="p-2 text-slate-500 hover:text-cyan-400">
                    <PlusCircle size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions / System Status */}
        <div className="col-span-4 space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-cyan-900/20 bg-gradient-to-br from-cyan-500/5 to-transparent">
             <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-6">Quick Actions</h3>
             <div className="space-y-3">
                <button className="w-full p-4 bg-cyan-600/10 hover:bg-cyan-600/20 text-cyan-400 text-sm font-bold rounded-xl border border-cyan-500/20 flex items-center justify-between transition-all group">
                   START NEW SCAN
                   <PlusCircle size={18} className="group-hover:rotate-90 transition-transform" />
                </button>
                <button className="w-full p-4 bg-slate-800/50 hover:bg-slate-800 text-slate-300 text-sm font-bold rounded-xl border border-slate-700 flex items-center justify-between transition-all">
                   OPEN STUDY NOTES
                   <BookMarked size={18} />
                </button>
             </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-cyan-900/20">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">AI Tutor Availability</h3>
             <div className="flex items-center gap-3 p-3 bg-teal-500/5 rounded-xl border border-teal-500/10 mb-2">
                <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                <span className="text-xs text-teal-400">Gemini 2.5 Flash Online</span>
             </div>
             <p className="text-[10px] text-slate-500 italic">
                Latency: 1.2s // Context Window: 1M tokens active
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
