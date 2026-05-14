import { create } from 'zustand';

interface Settings {
  backend_status: string;
  gemini_configured: boolean;
  active_model: string;
  analysis_mode: string;
  api_key_detected: boolean;
}

interface AppState {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedBone: string | null;
  setSelectedBone: (bone: string | null) => void;
  boneDetails: any | null;
  setBoneDetails: (details: any | null) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
  analysisResult: any | null;
  setAnalysisResult: (result: any | null) => void;
  chatHistory: any[];
  setChatHistory: (history: any[]) => void;
  settings: Settings | null;
  setSettings: (settings: Settings | null) => void;
  savedNotes: any[];
  setSavedNotes: (notes: any[]) => void;
  saveNote: (note: any) => void;
  bookmarkedNotes: string[];
  toggleBookmark: (id: string) => void;
  // Quiz State
  isQuizActive: boolean;
  setIsQuizActive: (active: boolean) => void;
  quizQuestions: any[];
  setQuizQuestions: (questions: any[]) => void;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: (index: number) => void;
  quizResults: any | null;
  setQuizResults: (results: any | null) => void;
  weakAreas: string[];
  setWeakAreas: (areas: string[]) => void;
  addWeakAreas: (areas: string[]) => void;
  quizMode: string;
  setQuizMode: (mode: string) => void;
  // Simulator State
  isSimulatorActive: boolean;
  setIsSimulatorActive: (active: boolean) => void;
  clinicalCaseData: any | null;
  setClinicalCaseData: (data: any | null) => void;
  // Modes
  isImmersiveMode: boolean;
  setIsImmersiveMode: (active: boolean) => void;
  focusMode: boolean;
  setFocusMode: (active: boolean) => void;
  isolateMode: boolean;
  setIsolateMode: (active: boolean) => void;
  explodeMode: boolean;
  setExplodeMode: (active: boolean) => void;
  clinicalMode: boolean;
  setClinicalMode: (active: boolean) => void;
  showLabels: boolean;
  setShowLabels: (active: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectedBone: null,
  setSelectedBone: (bone) => set({ selectedBone: bone }),
  boneDetails: null,
  setBoneDetails: (details) => set({ boneDetails: details }),
  isAnalyzing: false,
  setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  analysisResult: null,
  setAnalysisResult: (result) => set({ analysisResult: result }),
  chatHistory: [],
  setChatHistory: (history) => set({ chatHistory: history }),
  settings: null,
  setSettings: (settings) => set({ settings }),
  savedNotes: JSON.parse(localStorage.getItem('holomed_notes') || '[]'),
  setSavedNotes: (savedNotes) => set({ savedNotes }),
  saveNote: (note) => set((state) => {
    const newNotes = [note, ...state.savedNotes];
    localStorage.setItem('holomed_notes', JSON.stringify(newNotes));
    return { savedNotes: newNotes };
  }),
  bookmarkedNotes: JSON.parse(localStorage.getItem('holomed_bookmarks') || '[]'),
  toggleBookmark: (id) => set((state) => {
    const isBookmarked = state.bookmarkedNotes.includes(id);
    const newBookmarks = isBookmarked 
      ? state.bookmarkedNotes.filter(b => b !== id)
      : [...state.bookmarkedNotes, id];
    localStorage.setItem('holomed_bookmarks', JSON.stringify(newBookmarks));
    return { bookmarkedNotes: newBookmarks };
  }),
  // Quiz Initial State
  isQuizActive: false,
  setIsQuizActive: (isQuizActive) => set({ isQuizActive }),
  quizQuestions: [],
  setQuizQuestions: (quizQuestions) => set({ quizQuestions }),
  currentQuestionIndex: 0,
  setCurrentQuestionIndex: (currentQuestionIndex) => set({ currentQuestionIndex }),
  quizResults: null,
  setQuizResults: (quizResults) => set({ quizResults }),
  weakAreas: JSON.parse(localStorage.getItem('holomed_weak_areas') || '[]'),
  setWeakAreas: (weakAreas) => {
    localStorage.setItem('holomed_weak_areas', JSON.stringify(weakAreas));
    set({ weakAreas });
  },
  addWeakAreas: (newAreas) => set((state) => {
    const combined = Array.from(new Set([...state.weakAreas, ...newAreas]));
    localStorage.setItem('holomed_weak_areas', JSON.stringify(combined));
    return { weakAreas: combined };
  }),
  quizMode: 'General',
  setQuizMode: (quizMode) => set({ quizMode }),
  // Simulator Initial State
  isSimulatorActive: false,
  setIsSimulatorActive: (isSimulatorActive) => set({ isSimulatorActive }),
  clinicalCaseData: null,
  setClinicalCaseData: (clinicalCaseData) => set({ clinicalCaseData }),
  // Modes Initial State
  isImmersiveMode: false,
  setIsImmersiveMode: (isImmersiveMode) => set({ isImmersiveMode }),
  focusMode: false,
  setFocusMode: (focusMode) => set({ focusMode }),
  isolateMode: false,
  setIsolateMode: (isolateMode) => set({ isolateMode }),
  explodeMode: false,
  setExplodeMode: (explodeMode) => set({ explodeMode }),
  clinicalMode: false,
  setClinicalMode: (clinicalMode) => set({ clinicalMode }),
  showLabels: false,
  setShowLabels: (showLabels) => set({ showLabels }),
}));
