import { create } from 'zustand';

interface AnalysisResult {
  id: string;
  image_url: string;
  analysis: {
    anatomy: string;
    study_type: string;
    findings: string;
    impression: string;
    diagnosis: string;
    confidence: number;
    normal_vs_abnormal: {
      normal: string;
      abnormal: string;
    };
    how_to_read: string[];
    learning_points: string[];
    follow_up_questions: string[];
  };
}

interface BoneInfo {
  name: string;
  region: string;
  overview: string;
  function: string;
  articulations: string;
  muscle_attachments: string;
  blood_supply: string;
  nerve_relations: string;
  clinical_significance: string;
  common_fractures: string;
  imaging_appearance: string;
  mnemonics: string;
  viva_questions: string[];
  key_facts: string[];
}

interface HoloStore {
  selectedBone: string | null;
  boneData: BoneInfo | null;
  analysisResult: AnalysisResult | null;
  chatHistory: { role: string; content: string }[];
  isAnalyzing: boolean;
  
  setSelectedBone: (bone: string | null) => void;
  setBoneData: (data: BoneInfo | null) => void;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  addChatMessage: (role: string, content: string) => void;
  setAnalyzing: (status: boolean) => void;
  resetChat: () => void;
}

export const useStore = create<HoloStore>((set) => ({
  selectedBone: null,
  boneData: null,
  analysisResult: null,
  chatHistory: [
    { role: 'assistant', content: 'System initialized. I am your HoloMedAI tutor. How can I assist you today?' }
  ],
  isAnalyzing: false,

  setSelectedBone: (bone) => set({ selectedBone: bone }),
  setBoneData: (data) => set({ boneData: data }),
  setAnalysisResult: (result) => set({ analysisResult: result }),
  addChatMessage: (role, content) => set((state) => ({ 
    chatHistory: [...state.chatHistory, { role, content }] 
  })),
  setAnalyzing: (status) => set({ isAnalyzing: status }),
  resetChat: () => set({ chatHistory: [{ role: 'assistant', content: 'Chat history cleared. Ready for new queries.' }] }),
}));
