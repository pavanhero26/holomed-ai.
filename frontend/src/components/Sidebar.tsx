import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Activity, 
  Image as ImageIcon, 
  MessageSquare, 
  Settings, 
  BookOpen,
  FileText,
  FileSearch
} from 'lucide-react';

export const Sidebar = () => {
  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/anatomy', icon: Activity, label: 'Anatomy Explorer' },
    { path: '/xray', icon: ImageIcon, label: 'X-Ray Analysis' },
    { path: '/tutor', icon: MessageSquare, label: 'AI Tutor' },
    { path: '/learning-notes', icon: BookOpen, label: 'Learning Notes' },
    { path: '/notes-simplifier', icon: FileSearch, label: 'Notes Simplifier' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="w-64 h-full bg-background border-r border-white/5 flex flex-col p-4 z-50">
      <div className="flex items-center gap-3 px-2 mb-10">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center neon-border">
          <FileText className="text-black w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold tracking-tighter neon-text">HoloMed<span className="text-primary">AI</span></h1>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
              ${isActive 
                ? 'bg-primary/10 text-primary border border-primary/20' 
                : 'text-muted hover:bg-white/5 hover:text-foreground border border-transparent'}
            `}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
            {({ isActive }) => isActive && (
              <div className="ml-auto w-1.5 h-1.5 bg-primary rounded-full animate-pulse-cyan" />
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto p-4 glass rounded-2xl border border-primary/10">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span className="text-[10px] uppercase tracking-widest text-muted">System Active</span>
        </div>
        <p className="text-xs text-foreground/70 leading-relaxed">
          Gemini 2.0 Flash <br />
          <span className="text-primary">Ready for Analysis</span>
        </p>
      </div>
    </div>
  );
};
