import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { AnatomyExplorer } from './pages/AnatomyExplorer';
import { XrayAnalysis } from './pages/XrayAnalysis';
import { AITutor } from './pages/AITutor';
import { Settings } from './pages/Settings';
import { LearningNotes } from './pages/LearningNotes';
import { QuizSystem } from './pages/QuizSystem';
import { ClinicalSimulator } from './pages/ClinicalSimulator';
import { NotesSimplifier } from './pages/NotesSimplifier';
import { useAppStore } from './store';

const App = () => {
  const { isQuizActive, isImmersiveMode, isSimulatorActive } = useAppStore();

  return (
    <BrowserRouter>
      <div className={`h-screen w-full flex bg-[#020408] text-white overflow-hidden font-sans selection:bg-primary/30 selection:text-primary ${isImmersiveMode ? 'p-0' : 'p-4'}`}>
        {!isImmersiveMode && (
          <div className="w-[280px] h-full">
            <Sidebar />
          </div>
        )}
        <main className={`flex-1 h-full relative transition-all duration-700 ${isImmersiveMode ? 'p-0' : 'pl-4'}`}>
          <div className="h-full w-full relative z-10">
            {isQuizActive ? (
              <QuizSystem />
            ) : isSimulatorActive ? (
              <ClinicalSimulator />
            ) : (
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/anatomy" element={<AnatomyExplorer />} />
                <Route path="/xray" element={<XrayAnalysis />} />
                <Route path="/tutor" element={<AITutor />} />
                <Route path="/learning-notes" element={<LearningNotes />} />
                <Route path="/notes-simplifier" element={<NotesSimplifier />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            )}
          </div>
          
          {/* Global Neural Mesh Background */}
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#00f2ff10_0%,transparent_50%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;
