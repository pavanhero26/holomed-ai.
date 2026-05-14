import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  Trophy, 
  RotateCcw, 
  HelpCircle, 
  Timer,
  Award,
  Zap,
  Target,
  BookOpen
} from 'lucide-react';
import { useAppStore } from '../store';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const QuizSystem = () => {
  const { 
    quizQuestions, 
    setQuizQuestions, 
    currentQuestionIndex, 
    setCurrentQuestionIndex,
    setIsQuizActive,
    selectedBone,
    boneDetails,
    quizMode,
    addWeakAreas
  } = useAppStore();

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionWeakAreas, setSessionWeakAreas] = useState<string[]>([]);

  useEffect(() => {
    if (quizQuestions.length === 0) {
      startNewQuiz();
    }
  }, []);

  const startNewQuiz = async () => {
    setLoading(true);
    try {
      const context = selectedBone ? { bone: selectedBone, details: boneDetails, mode: quizMode } : { general: "anatomy", mode: quizMode };
      const res = await axios.post(`${API_URL}/api/quiz/generate`, { topic: quizMode });
      setQuizQuestions(res.data);
      setCurrentQuestionIndex(0);
      setScore(0);
      setQuizFinished(false);
      setIsAnswered(false);
      setSelectedOption(null);
      setSessionWeakAreas([]);
    } catch (err) {
      console.error("Failed to load quiz", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
  };

  const handleCheckAnswer = () => {
    if (!selectedOption) return;
    const currentQuestion = quizQuestions[currentQuestionIndex];
    if (selectedOption === currentQuestion.correct_answer) {
      setScore(s => s + 1);
    } else {
      const tags = currentQuestion.tags || [];
      setSessionWeakAreas(prev => Array.from(new Set([...prev, ...tags])));
      addWeakAreas(tags);
    }
    setIsAnswered(true);
  };

  const handleNext = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setIsAnswered(false);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-6">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
        <h2 className="text-2xl font-black text-primary animate-pulse uppercase tracking-[0.2em]">Assembling Exam...</h2>
      </div>
    );
  }

  if (quizFinished) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-full flex flex-col items-center justify-center space-y-8 max-w-2xl mx-auto text-center"
      >
        <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center neon-border">
          <Trophy size={48} className="text-primary" />
        </div>
        <div>
          <h2 className="text-4xl font-black mb-2 uppercase tracking-tighter">Session Complete</h2>
          <p className="text-muted">You've successfully completed the neural assessment for {selectedBone || 'General Anatomy'}.</p>
        </div>
        
        <div className="grid grid-cols-3 gap-6 w-full">
          <div className="glass p-6 rounded-2xl border border-white/5">
             <span className="text-[10px] font-bold text-muted uppercase block mb-1">Final Score</span>
             <p className="text-3xl font-black text-primary">{score}/{quizQuestions.length}</p>
          </div>
          <div className="glass p-6 rounded-2xl border border-white/5">
             <span className="text-[10px] font-bold text-muted uppercase block mb-1">Accuracy</span>
             <p className="text-3xl font-black text-accent">{Math.round((score/quizQuestions.length)*100)}%</p>
          </div>
          <div className="glass p-6 rounded-2xl border border-white/5">
             <span className="text-[10px] font-bold text-muted uppercase block mb-1">Clinical Streak</span>
             <p className="text-3xl font-black text-white">x{score}</p>
          </div>
        </div>

        {sessionWeakAreas.length > 0 && (
          <div className="w-full text-left glass p-6 rounded-2xl border border-red-500/20 bg-red-500/5">
            <h4 className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-3">Suggested Review Areas</h4>
            <div className="flex flex-wrap gap-2">
              {sessionWeakAreas.map((area, i) => (
                <span key={i} className="px-3 py-1 bg-red-500/10 text-red-200 rounded text-xs border border-red-500/20">
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <button 
            onClick={startNewQuiz}
            className="flex items-center gap-2 px-8 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold transition-all border border-white/10"
          >
            <RotateCcw size={18} /> Retake Quiz
          </button>
          <button 
            onClick={() => setIsQuizActive(false)}
            className="flex items-center gap-2 px-8 py-3 bg-primary text-black rounded-xl font-black transition-all hover:scale-105 shadow-lg shadow-primary/20"
          >
            Exit Workspace <ChevronRight size={18} />
          </button>
        </div>
      </motion.div>
    );
  }

  const currentQuestion = quizQuestions[currentQuestionIndex];
  if (!currentQuestion) return null;

  return (
    <div className="h-full flex flex-col gap-8 max-w-4xl mx-auto py-10">
      <header className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-xl border border-primary/20 text-primary">
            <Zap size={20} />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight uppercase">{selectedBone ? `${selectedBone} Assessment` : 'Anatomical Quiz'}</h2>
            <div className="flex items-center gap-2">
               <span className="px-2 py-0.5 bg-primary/20 text-primary text-[10px] font-bold uppercase rounded-md border border-primary/20">{quizMode} Mode</span>
               <p className="text-[10px] text-muted font-bold tracking-widest uppercase">Question {currentQuestionIndex + 1} of {quizQuestions.length}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-4 items-center">
           <div className="flex items-center gap-2 glass px-4 py-2 rounded-xl border border-white/10 text-xs font-mono">
              <Timer size={14} className="text-primary" />
              00:45
           </div>
           <div className="flex items-center gap-2 glass px-4 py-2 rounded-xl border border-white/10 text-xs font-mono">
              <Target size={14} className="text-accent" />
              {score} PTS
           </div>
        </div>
      </header>
      
      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${((currentQuestionIndex) / quizQuestions.length) * 100}%` }}
          className="h-full bg-primary"
        />
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Question Area */}
        <div className="space-y-6">
          <div className="glass p-8 rounded-3xl border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <HelpCircle size={100} />
            </div>
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-4 inline-block ${
              currentQuestion.difficulty === 'Easy' ? 'bg-green-500/10 text-green-500' :
              currentQuestion.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-500' :
              'bg-red-500/10 text-red-500'
            }`}>
              {currentQuestion.difficulty}
            </span>
            <h3 className="text-2xl font-bold leading-tight mb-8">{currentQuestion.question}</h3>
            
            <div className="space-y-3">
              {currentQuestion.options.map((option: string, i: number) => {
                const char = String.fromCharCode(65 + i);
                const isSelected = selectedOption === option;
                const isCorrect = isAnswered && option === currentQuestion.correct_answer;
                const isWrong = isAnswered && isSelected && option !== currentQuestion.correct_answer;

                return (
                  <button
                    key={i}
                    onClick={() => handleOptionSelect(option)}
                    disabled={isAnswered}
                    className={`w-full p-4 rounded-2xl border transition-all flex items-center gap-4 text-left group ${
                      isSelected ? 'border-primary bg-primary/10' : 
                      isCorrect ? 'border-green-500 bg-green-500/10' :
                      isWrong ? 'border-red-500 bg-red-500/10' :
                      'border-white/5 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                      isSelected ? 'bg-primary text-black' : 
                      isCorrect ? 'bg-green-500 text-black' :
                      isWrong ? 'bg-red-500 text-black' :
                      'bg-white/10 text-muted group-hover:text-white'
                    }`}>
                      {char}
                    </div>
                    <span className="text-sm font-medium">{option}</span>
                    <div className="ml-auto">
                      {isCorrect && <CheckCircle2 size={20} className="text-green-500" />}
                      {isWrong && <XCircle size={20} className="text-red-500" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {!isAnswered ? (
            <button 
              onClick={handleCheckAnswer}
              disabled={!selectedOption}
              className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest transition-all ${
                selectedOption 
                  ? 'bg-primary text-black hover:scale-[1.02] shadow-lg shadow-primary/20' 
                  : 'bg-white/5 text-muted cursor-not-allowed'
              }`}
            >
              Verify Identification
            </button>
          ) : (
            <button 
              onClick={handleNext}
              className="w-full py-4 bg-accent text-black rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] shadow-lg shadow-accent/20 transition-all flex items-center justify-center gap-2"
            >
              Next Objective <ChevronRight size={18} />
            </button>
          )}
        </div>

        {/* Explanation & Context */}
        <AnimatePresence>
          {isAnswered && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className={`glass p-6 rounded-3xl border ${
                selectedOption === currentQuestion.correct_answer ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'
              }`}>
                <div className="flex items-center gap-2 mb-4">
                  <Award size={18} className={selectedOption === currentQuestion.correct_answer ? 'text-green-500' : 'text-red-500'} />
                  <h4 className="font-bold text-sm uppercase tracking-wider">Neural Feedback</h4>
                </div>
                <p className="text-sm leading-relaxed mb-4">{currentQuestion.explanation}</p>
                <div className="flex flex-wrap gap-2">
                  {currentQuestion.tags.map((tag: string, i: number) => (
                    <span key={i} className="px-2 py-1 bg-white/10 rounded text-[10px] font-bold uppercase tracking-widest text-muted">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {selectedBone && (
                <div className="glass p-6 rounded-3xl border border-primary/20">
                  <h4 className="font-bold text-sm uppercase tracking-wider text-primary mb-4 flex items-center gap-2">
                    <BookOpen size={16} /> Clinical Pearl
                  </h4>
                  <p className="text-xs text-muted leading-relaxed italic">
                    {boneDetails?.clinical_significance || "Consider the clinical implications of this anatomical structure in trauma scenarios."}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
