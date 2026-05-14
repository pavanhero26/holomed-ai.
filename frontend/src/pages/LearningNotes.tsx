import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { 
  BookOpen, Search, Filter, Download, Trash2, Bookmark, BookmarkCheck,
  FileText, Microscope, Stethoscope, Zap, ArrowLeft, ChevronRight, MessageSquare, Eye
} from 'lucide-react';

const MOCK_RESOURCES = [
  { id: '1', title: 'Clinical Anatomy of the Knee', category: 'Orthopedics', type: 'PDF Guide', date: 'Curated', content: '# Clinical Anatomy of the Knee\n\nThe knee is a complex hinge joint...' },
  { id: '2', title: 'Chest X-Ray Interpretation 101', category: 'Radiology', type: 'Tutorial', date: 'Curated', content: '# Chest X-Ray Interpretation 101\n\nAlways use the ABCDE approach...' },
  { id: '3', title: 'Cranial Nerves Mnemonic Cheat Sheet', category: 'Neuroanatomy', type: 'Mnemonics', date: 'Curated', content: '# Cranial Nerves Mnemonic\n\nOh Oh Oh To Touch And Feel Very Good Velvet Such Heaven!' },
  { id: '4', title: 'Fracture Types and Management', category: 'Orthopedics', type: 'Clinical Pearls', date: 'Curated', content: '# Fracture Types\n\n- Transverse\n- Oblique\n- Spiral\n- Comminuted\n- Segmental' },
];

const ICONS: Record<string, any> = {
  'Anatomy': FileText,
  'Radiology': Microscope,
  'Orthopedics': Stethoscope,
  'Neuroanatomy': Zap,
  'default': BookOpen
};

const ArticleViewer = ({ article, onBack, onDownload, toggleBookmark, isBookmarked, askAI }: any) => {
  const Icon = ICONS[article.type] || ICONS['default'];
  
  const renderContent = (content: any) => {
    if (typeof content === 'string') {
      return (
        <div className="prose prose-invert max-w-none">
          {content.split('\n').map((line: string, i: number) => {
             if (line.startsWith('# ')) return <h1 key={i} className="text-3xl font-black mb-4 mt-8">{line.replace('# ', '')}</h1>;
             if (line.startsWith('## ')) return <h2 key={i} className="text-2xl font-bold mb-3 mt-6">{line.replace('## ', '')}</h2>;
             if (line.startsWith('- ')) return <li key={i} className="ml-4 text-muted list-disc">{line.replace('- ', '')}</li>;
             const imgMatch = line.match(/!\[([^\]]*)\]\((.*?)\)/);
             if (imgMatch) {
                return <img key={i} src={imgMatch[2]} alt={imgMatch[1]} className="rounded-xl border border-white/10 my-4 max-w-full" />;
             }
             return <p key={i} className="mb-4 text-muted leading-relaxed">{line}</p>;
          })}
        </div>
      );
    }
    
    if (typeof content === 'object') {
      const validKeys = Object.keys(content).filter(k => 
        k !== 'board_questions' && k !== 'board_style_questions' && 
        content[k] && (!Array.isArray(content[k]) || content[k].length > 0)
      );

      return (
        <div className="flex flex-col md:flex-row gap-8">
           <div className="md:w-64 flex-shrink-0">
             <div className="sticky top-8 glass p-6 rounded-2xl border border-white/5">
               <h3 className="text-sm font-black mb-4 tracking-widest text-primary flex items-center gap-2">
                 <FileText size={16} /> Table of Contents
               </h3>
               <ul className="space-y-2">
                 {validKeys.map((key) => (
                   <li key={`toc-${key}`}>
                     <a href={`#section-${key}`} className="text-xs text-muted hover:text-primary transition-colors capitalize">
                       {key.replace(/_/g, ' ')}
                     </a>
                   </li>
                 ))}
               </ul>
             </div>
           </div>

           <div className="flex-1 space-y-8">
           {Object.entries(content).map(([key, value]) => {
             if (key === 'board_questions' || key === 'board_style_questions') return null;
             const formattedKey = key.replace(/_/g, ' ').toUpperCase();
             if (Array.isArray(value)) {
               if (value.length === 0) return null;
               return (
                 <div key={key} id={`section-${key}`} className="glass p-6 rounded-2xl border border-white/5">
                   <h3 className="text-sm font-black mb-4 tracking-widest text-primary">{formattedKey}</h3>
                   <ul className="space-y-2">
                     {value.map((item: any, i: number) => (
                       <li key={i} className="text-sm text-muted flex items-start gap-3">
                          <ChevronRight size={14} className="mt-0.5 text-primary flex-shrink-0" /> {typeof item === 'string' ? item : JSON.stringify(item)}
                       </li>
                     ))}
                   </ul>
                 </div>
               );
             }
             if (typeof value === 'string' && value) {
               return (
                 <div key={key} id={`section-${key}`} className="glass p-6 rounded-2xl border border-white/5">
                   <h3 className="text-sm font-black mb-2 tracking-widest text-primary">{formattedKey}</h3>
                   <p className="text-sm text-muted leading-relaxed">{value}</p>
                 </div>
               );
             }
             return null;
           })}
        </div>
        </div>
      );
    }
    return <p>Content not displayable.</p>;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all border border-white/10"
        >
          <ArrowLeft size={16} /> Back to Library
        </button>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => askAI()}
            className="flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent hover:bg-accent/20 rounded-xl text-xs font-bold transition-all border border-accent/20"
          >
            <MessageSquare size={16} /> Ask AI
          </button>
          <button 
            onClick={() => toggleBookmark(article.id)}
            className={`p-2 rounded-xl transition-all border ${isBookmarked ? 'bg-primary text-black border-primary' : 'bg-white/5 text-muted border-white/10 hover:text-white'}`}
          >
            {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
          <button 
            onClick={() => onDownload(article)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-black hover:scale-105 rounded-xl text-xs font-black transition-all shadow-lg shadow-primary/20"
          >
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 pb-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <header className="text-center mb-12">
             <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary border border-primary/20 rotate-3">
               <Icon size={40} />
             </div>
             <div className="flex items-center justify-center gap-2 mb-4">
               <span className="px-3 py-1 bg-white/5 rounded-md text-[10px] uppercase tracking-widest font-bold border border-white/10">{article.category || 'General'}</span>
               <span className="px-3 py-1 bg-white/5 rounded-md text-[10px] uppercase tracking-widest font-bold border border-white/10">{article.type}</span>
               <span className="px-3 py-1 bg-white/5 rounded-md text-[10px] uppercase tracking-widest font-bold border border-white/10 text-primary">{article.date}</span>
             </div>
             <h1 className="text-5xl font-black tracking-tighter mb-4">{article.title}</h1>
          </header>

          <div className="bg-black/20 rounded-3xl p-8 md:p-12 border border-white/5 shadow-2xl">
            {renderContent(article.content)}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const LearningNotes = () => {
  const navigate = useNavigate();
  const { savedNotes, setSavedNotes, bookmarkedNotes, toggleBookmark } = useAppStore();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [viewingArticle, setViewingArticle] = useState<any | null>(null);

  const allResources = [...savedNotes, ...MOCK_RESOURCES];
  const categories = ['All', 'Bookmarks', ...Array.from(new Set(allResources.map(r => r.category)))];

  const filteredResources = allResources.filter(res => {
    const matchesSearch = res.title.toLowerCase().includes(search.toLowerCase()) || 
                          (res.category && res.category.toLowerCase().includes(search.toLowerCase()));
    let matchesFilter = true;
    if (activeFilter === 'Bookmarks') {
      matchesFilter = bookmarkedNotes.includes(res.id);
    } else if (activeFilter !== 'All') {
      matchesFilter = res.category === activeFilter;
    }
    return matchesSearch && matchesFilter;
  });

  const deleteNote = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = savedNotes.filter(n => n.id !== id);
    setSavedNotes(updated);
    localStorage.setItem('holomed_notes', JSON.stringify(updated));
  };

  const handleDownload = (e: React.MouseEvent | null, res: any) => {
    if (e) e.stopPropagation();
    if (res.content) {
      const blob = new Blob([JSON.stringify(res.content, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${res.title.replace(' ', '_')}.json`;
      a.click();
    } else {
      alert("This curated resource cannot be downloaded in this demo.");
    }
  };

  const askAI = () => {
    navigate('/tutor');
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <AnimatePresence mode="wait">
        {viewingArticle ? (
          <ArticleViewer 
            key="viewer"
            article={viewingArticle} 
            onBack={() => setViewingArticle(null)}
            onDownload={(res: any) => handleDownload(null, res)}
            toggleBookmark={toggleBookmark}
            isBookmarked={bookmarkedNotes.includes(viewingArticle.id)}
            askAI={askAI}
          />
        ) : (
          <motion.div 
            key="grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="h-full flex flex-col gap-6"
          >
            <header className="flex justify-between items-end">
              <div>
                <h2 className="text-4xl font-black tracking-tight mb-2">Learning <span className="text-primary">Notes</span></h2>
                <p className="text-muted text-sm">Your comprehensive medical knowledge hub and saved study notes.</p>
              </div>
            </header>

            <div className="flex gap-4">
              <div className="flex-1 glass p-4 rounded-2xl border border-white/10 flex items-center gap-3 focus-within:border-primary/50 transition-colors">
                <Search size={18} className="text-muted" />
                <input 
                  type="text" 
                  placeholder="Search library resources..." 
                  className="bg-transparent border-none outline-none text-sm w-full"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="glass p-4 rounded-2xl border border-white/10 flex items-center gap-3 min-w-[200px]">
                <Filter size={18} className="text-muted" />
                <select 
                  className="bg-transparent border-none outline-none text-sm w-full cursor-pointer appearance-none"
                  value={activeFilter}
                  onChange={(e) => setActiveFilter(e.target.value)}
                >
                  {categories.map(c => (
                    <option key={c} value={c} className="bg-background text-foreground">{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence>
                  {filteredResources.map((res) => {
                    const Icon = ICONS[res.type] || ICONS['default'];
                    const isBookmarked = bookmarkedNotes.includes(res.id);
                    
                    return (
                      <motion.div
                        key={res.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="glass p-6 rounded-3xl border border-white/5 relative group hover:border-primary/30 transition-all flex flex-col h-72"
                      >
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                          <Icon size={60} />
                        </div>
                        
                        <div className="flex justify-between items-start mb-4 relative z-10">
                          <div className="p-3 bg-primary/10 text-primary rounded-xl border border-primary/20">
                            <Icon size={20} />
                          </div>
                          <div className="flex items-center gap-2">
                             {isBookmarked && <BookmarkCheck size={14} className="text-primary" />}
                             <span className="text-[10px] font-bold uppercase tracking-widest text-muted">{res.date}</span>
                          </div>
                        </div>

                        <h3 className="text-lg font-bold mb-2 leading-tight relative z-10 group-hover:text-primary transition-colors line-clamp-2">{res.title}</h3>
                        <div className="flex items-center gap-2 mb-4 relative z-10">
                          <span className="px-2 py-1 bg-white/5 rounded-md text-[10px] border border-white/10 text-muted">{res.category || 'General'}</span>
                        </div>

                        <div className="mt-auto grid grid-cols-2 gap-2 relative z-10">
                          <button 
                            onClick={() => setViewingArticle(res)}
                            className="flex items-center justify-center gap-2 p-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl text-xs font-bold transition-all"
                          >
                            <Eye size={14} /> View
                          </button>
                          <button 
                            onClick={(e) => handleDownload(e, res)}
                            className="flex items-center justify-center gap-2 p-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all"
                          >
                            <Download size={14} /> Export
                          </button>
                        </div>
                        
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                            onClick={(e) => { e.stopPropagation(); toggleBookmark(res.id); }}
                            className={`p-1.5 rounded-lg transition-colors ${isBookmarked ? 'text-primary' : 'text-muted hover:text-white'}`}
                           >
                             <Bookmark size={14} />
                           </button>
                           {!res.date.includes('Curated') && (
                             <button 
                               onClick={(e) => deleteNote(e, res.id)}
                               className="p-1.5 text-muted hover:text-red-500 transition-colors"
                             >
                               <Trash2 size={14} />
                             </button>
                           )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {filteredResources.length === 0 && (
                  <div className="col-span-full py-20 text-center flex flex-col items-center justify-center glass rounded-3xl border border-white/5 border-dashed">
                    <Search className="text-muted mb-4 opacity-50" size={48} />
                    <p className="text-muted text-lg">No resources found matching your criteria.</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
