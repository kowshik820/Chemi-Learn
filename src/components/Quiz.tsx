import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Element, elements } from '../data/elements';
import { RefreshCw, Check, X, Clock, BookOpen, ChevronRight, ArrowLeft, Award, Flame, Lightbulb, Star } from 'lucide-react';

type Difficulty = 'easy' | 'medium' | 'hard';

interface Question {
  question: string;
  options: string[];
  correctIndex: number;
  element: Element;
  explanation: string;
  hint: string;
}

interface AnswerRecord {
  element: Element;
  selectedIndex: number | null;
  isCorrect: boolean;
  isTimedOut: boolean;
  timeTaken: number;
}

interface QuizProps {
  onAskMentor?: (question: string) => void;
}

const TOTAL = 10;
const PASS = 7;

const DIFF: Record<Difficulty, { time: number; label: string; color: string; desc: string }> = {
  easy:   { time: 30, label: 'Easy',   color: '#4ade80', desc: 'Names & Symbols' },
  medium: { time: 20, label: 'Medium', color: '#facc15', desc: 'Properties & Numbers' },
  hard:   { time: 15, label: 'Hard',   color: '#f87171', desc: 'Advanced Concepts' },
};

const CAT: Record<string, string> = {
  'alkali-metal': 'Alkali Metal', 'alkaline-earth-metal': 'Alkaline Earth Metal',
  'transition-metal': 'Transition Metal', 'post-transition-metal': 'Post-Transition Metal',
  'metalloid': 'Metalloid', 'nonmetal': 'Nonmetal', 'halogen': 'Halogen',
  'noble-gas': 'Noble Gas', 'lanthanide': 'Lanthanide', 'actinide': 'Actinide', 'unknown': 'Unknown',
};

function pick<T>(arr: T[], n: number, skip?: T): T[] {
  const f = skip !== undefined ? arr.filter(x => x !== skip) : [...arr];
  const r: T[] = [];
  for (let i = 0; i < Math.min(n, f.length); i++) {
    const j = Math.floor(Math.random() * f.length);
    r.push(f.splice(j, 1)[0]);
  }
  return r;
}

function shuf<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function mkQ(question: string, options: string[], correctIdx: number, element: Element, explanation: string, hint: string): Question {
  return { question, options, correctIndex: correctIdx, element, explanation, hint };
}

function genQ(diff: Difficulty, used: Set<number>): Question {
  const pool = elements.filter(e => !used.has(e.number));
  const el = pool.length > 3 ? pool[Math.floor(Math.random() * pool.length)] : elements[Math.floor(Math.random() * elements.length)];

  if (diff === 'easy') {
    if (Math.random() > 0.5) {
      const wrongs = pick(elements, 3, el).map(e => e.symbol);
      const opts = shuf([el.symbol, ...wrongs]);
      return mkQ(
        `What is the chemical symbol for ${el.name}?`,
        opts, opts.indexOf(el.symbol), el,
        `The symbol for ${el.name} is "${el.symbol}". Atomic number ${el.number}.`,
        `Think about the first letter(s) of the element name.`,
      );
    }
    const wrongs = pick(elements.filter(e => e.symbol !== el.symbol), 3).map(e => e.name);
    const opts = shuf([el.name, ...wrongs]);
    return mkQ(
      `Which element has the symbol "${el.symbol}"?`,
      opts, opts.indexOf(el.name), el,
      `"${el.symbol}" stands for ${el.name}. Atomic number ${el.number}.`,
      `Look for the element whose name starts with "${el.symbol.charAt(0)}".`,
    );
  }

  if (diff === 'medium') {
    const r = Math.random();
    if (r < 0.35) {
      const cats = [...new Set(elements.map(e => e.category))];
      const wrongs = pick(cats, 3, el.category);
      const opts = shuf([el.category, ...wrongs]);
      const lbl = (c: string) => CAT[c] || c;
      const dOpts = opts.map(lbl);
      return mkQ(
        `What category does ${el.name} belong to?`,
        dOpts, dOpts.indexOf(lbl(el.category)), el,
        `${el.name} is a ${lbl(el.category)}. Elements in this group share similar properties.`,
        `Check the element's position on the periodic table.`,
      );
    }
    if (r < 0.65) {
      const correct = el.number.toString();
      const wrongs = new Set<string>();
      let att = 0;
      while (wrongs.size < 3 && att < 100) {
        const n = (el.number + Math.floor(Math.random() * 16) - 8).toString();
        if (n !== correct && parseInt(n) > 0 && parseInt(n) <= 118) wrongs.add(n);
        att++;
      }
      while (wrongs.size < 3) wrongs.add((Math.floor(Math.random() * 118) + 1).toString());
      const opts = shuf([correct, ...wrongs]);
      return mkQ(
        `What is the atomic number of ${el.name}?`,
        opts, opts.indexOf(correct), el,
        `${el.name} has atomic number ${el.number}, meaning it has ${el.number} protons.`,
        `The atomic number is the element's position in the table (1 to 118).`,
      );
    }
    if (r < 0.85) {
      const phases = ['Gas', 'Liquid', 'Solid'];
      const opts = shuf(phases);
      return mkQ(
        `What state is ${el.name} at room temperature?`,
        opts, opts.indexOf(el.phase), el,
        `${el.name} is a ${el.phase.toLowerCase()} at room temperature.`,
        `Most elements are solid. Only bromine and mercury are liquid.`,
      );
    }
    const correct = el.mass.toString();
    const wrongs = new Set<string>();
    let att = 0;
    while (wrongs.size < 3 && att < 100) {
      const n = (el.mass + (Math.random() * 25 - 12.5)).toFixed(1);
      if (n !== correct && parseFloat(n) > 0) wrongs.add(n);
      att++;
    }
    while (wrongs.size < 3) wrongs.add((Math.random() * 200 + 5).toFixed(1));
    const opts = shuf([correct, ...wrongs]);
    return mkQ(
      `What is the atomic mass of ${el.name}?`,
      opts, opts.indexOf(correct), el,
      `${el.name} has an atomic mass of ${el.mass}.`,
      `Atomic mass roughly equals protons plus neutrons.`,
    );
  }

  // Hard
  const r = Math.random();
  if (r < 0.3) {
    const wrongs = pick(elements.filter(e => e.number !== el.number), 3).map(e => e.electronConfig);
    const opts = shuf([el.electronConfig, ...wrongs]);
    return mkQ(
      `What is the electron configuration of ${el.name}?`,
      opts, opts.indexOf(el.electronConfig), el,
      `${el.name} has electron configuration ${el.electronConfig} with ${el.shells[el.shells.length - 1]} valence electron(s).`,
      `Follow the Aufbau order: 1s, 2s, 2p, 3s, 3p, 4s, 3d...`,
    );
  }
  if (r < 0.55) {
    const correct = el.shells[el.shells.length - 1].toString();
    const all = ['1','2','3','4','5','6','7','8'].filter(v => v !== correct);
    const opts = shuf([correct, ...pick(all, 3)]);
    return mkQ(
      `How many valence electrons does ${el.name} have?`,
      opts, opts.indexOf(correct), el,
      `${el.name} has ${correct} valence electron(s). Shell distribution: ${el.shells.join(', ')}.`,
      `For main group elements, valence equals group number (1-2) or group-10 (13-18).`,
    );
  }
  if (r < 0.8) {
    const correct = el.col.toString();
    const all = Array.from({length: 18}, (_, i) => (i+1).toString()).filter(g => g !== correct);
    const opts = shuf([correct, ...pick(all, 3)]);
    return mkQ(
      `What group (column) is ${el.name} in?`,
      opts, opts.indexOf(correct), el,
      `${el.name} is in Group ${el.col}. Elements in the same group share similar properties.`,
      `Groups are numbered 1-18 from left to right.`,
    );
  }
  const correct = el.shells.length.toString();
  const all = ['1','2','3','4','5','6','7'].filter(v => v !== correct);
  const opts = shuf([correct, ...pick(all, 3)]);
  return mkQ(
    `How many electron shells does ${el.name} have?`,
    opts, opts.indexOf(correct), el,
    `${el.name} has ${correct} electron shell(s): ${el.shells.join(', ')}.`,
    `The period (row) number tells you how many shells an element has.`,
  );
}

const Quiz: React.FC<QuizProps> = ({ onAskMentor }) => {
  const [screen, setScreen] = useState<'menu' | 'quiz' | 'result'>('menu');
  const [diff, setDiff] = useState<Difficulty>('easy');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showHint, setShowHint] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  const q = questions[qi] || null;
  const s = DIFF[diff];
  const correctCount = answers.filter(a => a.isCorrect).length;
  const timedOut = answers.filter(a => a.isTimedOut).length;

  function bestStreak(): number {
    let best = 0, cur = 0;
    for (const a of answers) { if (a.isCorrect) { cur++; best = Math.max(best, cur); } else cur = 0; }
    return best;
  }
  function currentStreak(): number {
    let c = 0;
    for (let i = answers.length - 1; i >= 0; i--) { if (answers[i].isCorrect) c++; else break; }
    return c;
  }

  // Timer
  useEffect(() => {
    if (screen !== 'quiz' || revealed || !q) return;
    if (timeLeft <= 0) { doAnswer(-1); return; }
    const t = setTimeout(() => setTimeLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, screen, revealed, q]);

  const doAnswer = (idx: number) => {
    if (revealed || !q) return;
    setPicked(idx);
    setRevealed(true);
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    setAnswers(prev => [...prev, {
      element: q.element, selectedIndex: idx < 0 ? null : idx,
      isCorrect: idx === q.correctIndex, isTimedOut: idx < 0, timeTaken: elapsed,
    }]);
    setTimeout(() => { if (qi + 1 >= TOTAL) setScreen('result'); }, 3500);
  };

  const nextQ = () => {
    if (qi + 1 >= TOTAL) { setScreen('result'); return; }
    setQi(p => p + 1);
    setPicked(null);
    setRevealed(false);
    setShowHint(false);
    setTimeLeft(s.time);
    setStartTime(Date.now());
  };

  const startQuiz = (d: Difficulty) => {
    setDiff(d);
    const used = new Set<number>();
    const qs: Question[] = [];
    for (let i = 0; i < TOTAL; i++) {
      const qq = genQ(d, used);
      qs.push(qq);
      used.add(qq.element.number);
    }
    setQuestions(qs);
    setQi(0); setAnswers([]);
    setPicked(null); setRevealed(false); setShowHint(false);
    setTimeLeft(DIFF[d].time); setStartTime(Date.now());
    setScreen('quiz');
  };

  const goMenu = () => { setScreen('menu'); setQuestions([]); };

  // ========== MENU ==========
  if (screen === 'menu') {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-2">Test Your Chemistry Knowledge</h2>
          <p className="text-gray-400">Choose your difficulty level to begin</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
          {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => {
            const x = DIFF[d];
            return (
              <motion.button key={d} onClick={() => startQuiz(d)}
                whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
                className="bg-gray-800/50 hover:bg-gray-700/50 rounded-2xl p-6 text-left border border-gray-700/30 transition-all"
                style={{ borderTop: `3px solid ${x.color}` }}>
                <h3 className="text-lg font-bold text-white mb-1">{x.label}</h3>
                <p className="text-xs text-gray-400 mb-3">{x.desc}</p>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Clock size={12} /> {x.time}s</span>
                  <span className="flex items-center gap-1">{TOTAL} questions</span>
                </div>
              </motion.button>
            );
          })}
        </div>
        <div className="max-w-2xl mx-auto bg-gray-800/30 rounded-xl p-4 border border-gray-700/30">
          <h4 className="text-sm font-semibold text-gray-300 mb-2">Question types</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-400">
            <div><span className="text-green-400 font-medium">Easy:</span> Element names and symbols</div>
            <div><span className="text-yellow-400 font-medium">Medium:</span> Categories, atomic numbers, states, masses</div>
            <div><span className="text-red-400 font-medium">Hard:</span> Electron config, valence electrons, groups, shells</div>
          </div>
        </div>
      </div>
    );
  }

  // ========== RESULT ==========
  if (screen === 'result') {
    const pct = answers.length > 0 ? Math.round((correctCount / answers.length) * 100) : 0;
    const passed = correctCount >= PASS;

    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-6 py-4">
        <button onClick={goMenu} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors mx-auto">
          <ArrowLeft size={14} /> Back to menu
        </button>

        {passed ? (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }} className="space-y-3">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30 mx-auto">
              <Award size={40} className="text-white" />
            </div>
            <h3 className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-amber-500 bg-clip-text text-transparent">Chemistry Scholar</h3>
            <p className="text-sm text-gray-400">Scored {correctCount} out of {TOTAL}</p>
            <div className="flex justify-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={18} className={i < Math.ceil(correctCount / 2) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-700'} />
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="text-5xl">{pct >= 50 ? '👍' : '📚'}</div>
        )}

        <div className="relative w-28 h-28 mx-auto">
          <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
            <circle cx="56" cy="56" r="48" fill="none" stroke="#374151" strokeWidth="7" />
            <circle cx="56" cy="56" r="48" fill="none"
              stroke={pct >= 70 ? '#4ade80' : pct >= 50 ? '#facc15' : '#f87171'}
              strokeWidth="7" strokeLinecap="round"
              strokeDasharray={`${(pct / 100) * 302} 302`} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-white">{pct}%</span>
            <span className="text-[10px] text-gray-400">{correctCount}/{TOTAL}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
          <SCard label="Correct" value={correctCount} color="#4ade80" />
          <SCard label="Wrong" value={answers.length - correctCount} color="#f87171" />
          <SCard label="Best Streak" value={bestStreak()} color="#ffd43b" />
          <SCard label="Timed Out" value={timedOut} color="#a78bfa" />
        </div>

        <div className="max-w-lg mx-auto text-left">
          <h4 className="text-sm font-semibold text-gray-300 mb-2">Review</h4>
          <div className="space-y-1">
            {answers.map((a, i) => (
              <div key={i} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${a.isCorrect ? 'bg-green-900/10' : 'bg-red-900/10'}`}>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${a.isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                  {a.isCorrect ? <Check size={10} className="text-white" /> : <X size={10} className="text-white" />}
                </div>
                <span className="text-xs text-white">{a.element.name}</span>
                {a.isTimedOut && <span className="text-[10px] text-orange-400">Timed out</span>}
                <span className="text-[10px] text-gray-500 ml-auto">{a.timeTaken}s</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={() => startQuiz(diff)} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-colors">
            <RefreshCw size={16} /> Retry {DIFF[diff].label}
          </button>
          <button onClick={goMenu} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-700 hover:bg-gray-600 text-white font-medium text-sm transition-colors">
            Change Difficulty
          </button>
        </div>
      </motion.div>
    );
  }

  // ========== QUIZ ==========
  if (!q) return null;

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <button onClick={goMenu} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors">
          <ArrowLeft size={14} /> Quit
        </button>
        <div className="flex items-center gap-1.5">
          {questions.map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${
              i < qi ? answers[i].isCorrect ? 'bg-green-400' : 'bg-red-400' :
              i === qi ? 'bg-white' : 'bg-gray-700'
            }`} />
          ))}
        </div>
        <div className="flex items-center gap-3">
          {currentStreak() >= 2 && (
            <span className="text-xs text-orange-400 flex items-center gap-1"><Flame size={12} /> {currentStreak()}</span>
          )}
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded ${timeLeft <= 5 ? 'bg-red-500/20' : 'bg-gray-800/50'}`}>
            <Clock size={11} className={timeLeft <= 5 ? 'text-red-400' : 'text-gray-400'} />
            <span className={`text-sm font-mono font-bold w-4 text-center ${timeLeft <= 5 ? 'text-red-400' : 'text-gray-300'}`}>{timeLeft}</span>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
        <motion.div className="h-full rounded-full" style={{ backgroundColor: s.color }}
          animate={{ width: `${((qi + (revealed ? 1 : 0)) / TOTAL) * 100}%` }} transition={{ duration: 0.3 }} />
      </div>

      {/* Question - plain text only, no symbols, no hints that reveal answers */}
      <motion.div key={qi} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800/40 rounded-xl p-5 text-center border border-gray-700/30">
        <span className="text-[10px] px-2 py-0.5 rounded-full border mb-2 inline-block"
          style={{ borderColor: s.color + '40', color: s.color, backgroundColor: s.color + '10' }}>
          {s.label}
        </span>
        <h3 className="text-lg sm:text-xl font-bold text-white mt-1">{q.question}</h3>

        {!revealed && (
          <button onClick={() => setShowHint(!showHint)}
            className="mt-2 text-xs text-gray-500 hover:text-gray-300 transition-colors underline underline-offset-2">
            {showHint ? 'Hide hint' : 'Need a hint?'}
          </button>
        )}
        <AnimatePresence>
          {showHint && !revealed && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="mt-2 text-xs text-yellow-400/70 italic flex items-center justify-center gap-1">
              <Lightbulb size={11} /> {q.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {q.options.map((opt, i) => {
          const isPicked = picked === i;
          const isRight = i === q.correctIndex;
          let border = 'border-gray-700/30';
          let bg = 'bg-gray-800/50 hover:bg-gray-700/50 hover:border-gray-600/50';
          let lbl = 'bg-gray-700/50 text-gray-300';

          if (revealed) {
            if (isRight) { border = 'border-green-500/50'; bg = 'bg-green-900/20'; lbl = 'bg-green-500 text-white'; }
            else if (isPicked) { border = 'border-red-500/50'; bg = 'bg-red-900/20'; lbl = 'bg-red-500 text-white'; }
            else { bg = 'bg-gray-800/20 opacity-40'; }
          }

          return (
            <motion.button key={i}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              disabled={revealed} onClick={() => doAnswer(i)}
              className={`flex items-center gap-3 p-3 sm:p-3.5 rounded-xl border text-left transition-all ${border} ${bg} ${!revealed ? 'cursor-pointer active:scale-[0.98]' : 'cursor-default'}`}>
              <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${lbl}`}>
                {revealed && isRight ? <Check size={14} /> : revealed && isPicked ? <X size={14} /> : String.fromCharCode(65 + i)}
              </span>
              <span className="text-sm text-white flex-1">{opt}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Explanation */}
      <AnimatePresence>
        {revealed && (
          <motion.div key={`fb-${qi}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={`rounded-xl p-4 border ${picked === q.correctIndex ? 'bg-green-900/10 border-green-500/30' : picked === -1 ? 'bg-orange-900/10 border-orange-500/30' : 'bg-red-900/10 border-red-500/30'}`}>
            <div className="flex items-center gap-2 mb-2">
              {picked === q.correctIndex ? (
                <span className="text-sm font-semibold text-green-400">Correct!</span>
              ) : picked === -1 ? (
                <span className="text-sm font-semibold text-orange-400">Time&apos;s up!</span>
              ) : (
                <span className="text-sm font-semibold text-red-400">Incorrect</span>
              )}
            </div>

            {picked !== q.correctIndex && (
              <div className="mb-3 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20">
                <span className="text-[10px] font-semibold text-green-400 uppercase tracking-wide">Correct answer</span>
                <p className="text-sm text-white font-medium mt-0.5">{q.options[q.correctIndex]}</p>
              </div>
            )}

            {picked !== null && picked !== -1 && picked !== q.correctIndex && (
              <div className="mb-3 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20">
                <span className="text-[10px] font-semibold text-red-400 uppercase tracking-wide">Your answer</span>
                <p className="text-sm text-gray-300 mt-0.5">{q.options[picked]}</p>
              </div>
            )}

            <div className="flex items-start gap-2 mb-3">
              <Lightbulb size={13} className="text-blue-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-300 leading-relaxed">{q.explanation}</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-700/20">
              {onAskMentor && (
                <button onClick={() => onAskMentor(`Tell me about ${q.element.name}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-700/50 hover:bg-gray-700 text-xs text-gray-300 hover:text-white transition-colors">
                  <BookOpen size={12} /> Learn more
                </button>
              )}
              <button onClick={nextQ}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs text-white font-medium transition-colors ml-auto">
                {qi + 1 >= TOTAL ? 'See Results' : 'Next'} <ChevronRight size={12} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SCard: React.FC<{ label: string; value: number; color?: string }> = ({ label, value }) => (
  <div className="bg-gray-800/50 rounded-xl p-3 border border-gray-700/30">
    <div className="text-lg font-bold text-white">{value}</div>
    <div className="text-[10px] text-gray-400">{label}</div>
  </div>
);

export default Quiz;
