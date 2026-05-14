import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store';
import { ErrorBoundary } from '../components/ErrorBoundary';
import axios from 'axios';
import { Activity, ShieldCheck, ChevronRight, CheckCircle2, XCircle, ArrowLeft, Bookmark, Brain } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const ClinicalSimulator = () => {
  const { isSimulatorActive, setIsSimulatorActive, clinicalCaseData, setClinicalCaseData, saveNote } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState('Colles Fracture');
  const [step, setStep] = useState(0); // 0 = setup, 1 = questions, 2 = reasoning/review
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState(0);

  const fetchCase = async () => {
    setLoading(true);
    setStep(0);
    setAnswers({});
    setScore(0);
    try {
      const response = await axios.post(`${API_URL}/api/generate-case`, { topic, difficulty: 'Medium' });
      setClinicalCaseData(response.data);
      setStep(1);
    } catch (e) {
      console.error(e);
      // Fallback
      setClinicalCaseData({
        case_id: "CASE-999",
        patient_history: "A 65-year-old woman falls on an outstretched hand and presents with a dinner fork deformity of the wrist. She complains of severe pain and inability to move the joint.",
        symptoms: ["Severe wrist pain", "Swelling", "Visible deformity"],
        examination_findings: "Tenderness over distal radius, dinner fork deformity present, neurovascular status intact.",
        initial_questions: [
          { question: "What is the most likely diagnosis?", options: ["Colles' fracture", "Smith's fracture", "Scaphoid fracture", "Barton's fracture"], answer: "Colles' fracture" },
          { question: "Which imaging modality is the initial choice?", options: ["MRI", "CT scan", "X-ray (PA and lateral)", "Ultrasound"], answer: "X-ray (PA and lateral)" }
        ],
        correct_diagnosis: "Colles' fracture",
        differential_diagnosis: ["Smith's fracture", "Barton's fracture"],
        recommended_imaging: "X-ray (PA and lateral) of the wrist.",
        expert_reasoning: ["Mechanism of injury suggests distal radius involvement.", "Dinner fork deformity is classic for dorsal displacement of distal radius."],
        management_plan: "Closed reduction and casting if non-displaced. Volar plate fixation if unstable.",
        anatomy_review: "The distal radius articulates with the scaphoid and lunate."
      });
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (qIndex: number, selected: string) => {
    setAnswers(prev => ({ ...prev, [qIndex]: selected }));
  };

  const submitAnswers = () => {
    let currentScore = 0;
    clinicalCaseData?.initial_questions.forEach((q: any, i: number) => {
      if (answers[i] === q.answer) currentScore++;
    });
    setScore(currentScore);
    setStep(2);
  };

  const saveCaseToLibrary = () => {
    if (!clinicalCaseData) return;
    saveNote({
      id: Date.now().toString(),
      title: `Clinical Case: ${clinicalCaseData.correct_diagnosis}`,
      category: 'Clinical Case',
      type: 'Simulation',
      date: new Date().toLocaleDateString(),
      content: clinicalCaseData
    });
    alert("Case saved to Learning Library!");
  };

  if (!isSimulatorActive) return null;

  return (
    <ErrorBoundary>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="h-full flex flex-col gap-6"
      >
        <header className="flex justify-between items-center glass p-6 rounded-3xl border border-white/5">
           <div>
             <button onClick={() => setIsSimulatorActive(false)} className="flex items-center gap-2 text-xs font-bold text-muted hover:text-white mb-2">
               <ArrowLeft size={14} /> Return to Dashboard
             </button>
             <h2 className="text-3xl font-black flex items-center gap-3">
               <Activity className="text-primary" /> Clinical Reasoning <span className="text-primary">Simulator</span>
             </h2>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar pb-10">
          {step === 0 && (
            <div className="glass p-12 rounded-3xl text-center max-w-2xl mx-auto border border-primary/20">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                 <ShieldCheck className="text-primary" size={48} />
              </div>
              <h3 className="text-2xl font-black mb-4">Start Simulation</h3>
              <p className="text-muted mb-8">Enter a topic or pathology to simulate a realistic clinical encounter. You will evaluate history, answer diagnostic questions, and compare your reasoning against expert logic.</p>
              
              <div className="flex gap-4">
                <input 
                  type="text" 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Asthma, Colles Fracture, Appendicitis"
                  className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 focus:outline-none focus:border-primary font-bold text-sm"
                />
                <button 
                  onClick={fetchCase}
                  disabled={loading}
                  className="px-6 py-3 bg-primary text-black font-black rounded-xl hover:scale-105 transition-all disabled:opacity-50"
                >
                  {loading ? 'Generating...' : 'Start Case'}
                </button>
              </div>
            </div>
          )}

          {step === 1 && clinicalCaseData && (
            <div className="max-w-4xl mx-auto space-y-6">
               <div className="glass p-8 rounded-3xl border border-white/5">
                 <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] uppercase font-black tracking-widest rounded-full mb-4 inline-block">
                   Case ID: {clinicalCaseData.case_id}
                 </span>
                 <h3 className="text-xl font-bold mb-4">Patient Presentation</h3>
                 <p className="text-muted leading-relaxed mb-6 bg-black/20 p-4 rounded-xl border border-white/5">{clinicalCaseData.patient_history}</p>
                 
                 <div className="grid grid-cols-2 gap-4 mb-6">
                   <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                     <h4 className="text-xs font-black uppercase text-accent mb-2">Symptoms</h4>
                     <ul className="space-y-1">
                       {clinicalCaseData.symptoms?.map((s: string, i: number) => <li key={i} className="text-xs text-muted">• {s}</li>)}
                     </ul>
                   </div>
                   <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                     <h4 className="text-xs font-black uppercase text-accent mb-2">Examination Findings</h4>
                     <p className="text-xs text-muted">{clinicalCaseData.examination_findings}</p>
                   </div>
                 </div>
               </div>

               <div className="glass p-8 rounded-3xl border border-white/5">
                 <h3 className="text-xl font-bold mb-6">Clinical Assessment</h3>
                 <div className="space-y-8">
                   {clinicalCaseData.initial_questions?.map((q: any, i: number) => (
                     <div key={i} className="space-y-4">
                        <p className="font-bold text-sm">{i+1}. {q.question}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {q.options?.map((opt: string, j: number) => (
                            <button
                              key={j}
                              onClick={() => handleAnswer(i, opt)}
                              className={`p-4 rounded-xl text-left text-sm font-bold transition-all border ${
                                answers[i] === opt 
                                  ? 'bg-primary/20 border-primary text-primary' 
                                  : 'bg-white/5 border-white/10 text-muted hover:bg-white/10'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                     </div>
                   ))}
                 </div>
                 
                 <button 
                   onClick={submitAnswers}
                   disabled={Object.keys(answers).length !== clinicalCaseData.initial_questions?.length}
                   className="mt-8 w-full py-4 bg-primary text-black font-black rounded-xl hover:scale-[1.01] transition-all disabled:opacity-50"
                 >
                   Submit Assessment
                 </button>
               </div>
            </div>
          )}

          {step === 2 && clinicalCaseData && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="glass p-8 rounded-3xl border border-primary/30 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
                <h3 className="text-2xl font-black mb-2 relative z-10">Simulation Complete</h3>
                <p className="text-muted relative z-10">You scored {score} out of {clinicalCaseData.initial_questions?.length}</p>
              </div>

              <div className="glass p-8 rounded-3xl border border-white/5 space-y-8">
                <div>
                  <h4 className="text-sm font-black text-primary uppercase tracking-widest mb-4">Correct Diagnosis</h4>
                  <p className="text-xl font-bold bg-primary/10 text-primary p-4 rounded-xl border border-primary/20 inline-block">{clinicalCaseData.correct_diagnosis}</p>
                </div>

                <div>
                  <h4 className="text-sm font-black text-accent uppercase tracking-widest mb-4 flex items-center gap-2"><Brain size={16}/> Expert Reasoning</h4>
                  <div className="space-y-3">
                    {clinicalCaseData.expert_reasoning?.map((r: string, i: number) => (
                      <div key={i} className="flex gap-4">
                        <div className="w-6 h-6 rounded-full bg-accent/20 text-accent flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">{i+1}</div>
                        <p className="text-sm text-muted">{r}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                    <h4 className="text-xs font-black uppercase text-muted mb-2">Management Plan</h4>
                    <p className="text-sm text-foreground/80">{clinicalCaseData.management_plan}</p>
                  </div>
                  <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                    <h4 className="text-xs font-black uppercase text-muted mb-2">Anatomy Review</h4>
                    <p className="text-sm text-foreground/80">{clinicalCaseData.anatomy_review}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setStep(0)}
                  className="flex-1 py-4 bg-white/5 hover:bg-white/10 rounded-xl font-bold transition-all border border-white/10 text-sm"
                >
                  Start New Case
                </button>
                <button 
                  onClick={saveCaseToLibrary}
                  className="flex-1 py-4 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/50 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <Bookmark size={18} /> Save Case to Library
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </ErrorBoundary>
  );
};
