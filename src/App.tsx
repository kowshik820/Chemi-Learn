import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PeriodicTable, { CategoryLegend } from './components/PeriodicTable';
import ElementDetail from './components/ElementDetail';
import AIMentor from './components/AIMentor';
import Quiz from './components/Quiz';
import MemorizationTricks from './components/MemorizationTricks';
import { Element, elementColors, searchElements, getElementByNumber } from './data/elements';
import { Bot, TestTube, Grid3X3, Search, Atom, Sparkles } from 'lucide-react';

type Tab = 'table' | 'quiz';

const App: React.FC = () => {
  const [selectedElement, setSelectedElement] = useState<Element | null>(null);
  const [highlightedElement, setHighlightedElement] = useState<Element | null>(null);
  const [mentorOpen, setMentorOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Element[]>([]);

  const handleSelectElement = useCallback((element: Element) => {
    setSelectedElement(prev => prev?.number === element.number ? null : element);
  }, []);

  const handleAskMentor = useCallback((_question: string) => {
    setMentorOpen(true);
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      const results = searchElements(query);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const tabs = [
    { id: 'table' as Tab, label: 'Periodic Table', icon: Grid3X3 },
    { id: 'quiz' as Tab, label: 'Quiz', icon: TestTube },
  ];

  const popularElementNumbers = [1, 6, 8, 26, 29, 47, 79, 80];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500/3 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-cyan-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Atom size={22} className="text-white" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    ChemiLearn
                  </h1>
                  <p className="text-[10px] sm:text-xs text-gray-500">AI-Powered Chemistry Explorer</p>
                </div>
              </div>

              {/* Search */}
              <div className="relative w-full sm:w-72">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => handleSearch(e.target.value)}
                  placeholder="Search elements by name, symbol, or number..."
                  className="w-full bg-gray-800/50 border border-gray-700/30 rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all"
                />

                {/* Search results dropdown */}
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-gray-900 border border-gray-700/50 rounded-xl shadow-xl overflow-hidden z-50 max-h-60 overflow-y-auto">
                    {searchResults.slice(0, 8).map((el: Element) => (
                      <button
                        key={el.number}
                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-800/50 transition-colors text-left"
                        onClick={() => {
                          setSelectedElement(el);
                          setSearchQuery('');
                          setSearchResults([]);
                        }}
                      >
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                          style={{ backgroundColor: elementColors[el.category] + '30', color: elementColors[el.category] }}>
                          {el.symbol}
                        </div>
                        <div>
                          <div className="text-sm text-white">{el.name}</div>
                          <div className="text-[10px] text-gray-500">#{el.number} • {el.mass} u</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
          <div className="flex gap-1 bg-gray-800/30 rounded-xl p-1 w-fit">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-gray-700/50 text-white shadow-sm'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/30'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
          <AnimatePresence mode="wait">
            {activeTab === 'table' && (
              <motion.div
                key="table"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* Element Detail Panel */}
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1 min-w-0">
                    <PeriodicTable
                      selectedElement={selectedElement}
                      onSelectElement={handleSelectElement}
                      highlightedElement={highlightedElement}
                    />
                    <CategoryLegend onHover={setHighlightedElement} />
                  </div>

                  {/* Element Detail Side Panel */}
                  <AnimatePresence>
                    {selectedElement && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="lg:w-[560px] flex-shrink-0"
                      >
                        <div className="lg:sticky lg:top-20">
                          <ElementDetail
                            element={selectedElement}
                            onClose={() => setSelectedElement(null)}
                            onAskMentor={handleAskMentor}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Quick Element Cards (when no element selected) */}
                {!selectedElement && (
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
                      <Sparkles size={14} className="text-yellow-400" />
                      Quick Explore — Popular Elements
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {popularElementNumbers.map(num => {
                        const el = getElementByNumber(num);
                        if (!el) return null;
                        const color = elementColors[el.category];
                        return (
                          <button
                            key={el.number}
                            onClick={() => setSelectedElement(el)}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-800/40 hover:bg-gray-800/60 border border-gray-700/30 transition-all hover:scale-105"
                          >
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                              style={{ backgroundColor: color + '25', color }}>
                              {el.symbol}
                            </div>
                            <div className="text-left">
                              <div className="text-xs text-white font-medium">{el.name}</div>
                              <div className="text-[10px] text-gray-500">#{el.number} • {el.phase}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Memorization Tricks */}
                <MemorizationTricks />
              </motion.div>
            )}

            {activeTab === 'quiz' && (
              <motion.div
                key="quiz"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="max-w-2xl mx-auto">
                  <Quiz onAskMentor={handleAskMentor} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-800/50 mt-8">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 text-center">
            <p className="text-xs text-gray-600">
              🧪 ChemiLearn — Interactive AI-Powered Chemistry Education • Click any element to explore • Ask ChemiBot for help
            </p>
          </div>
        </footer>
      </div>

      {/* AI Mentor Floating Button */}
      {!mentorOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setMentorOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all"
          title="Open ChemiBot"
        >
          <Bot size={24} className="text-white" />
        </motion.button>
      )}

      {/* AI Mentor Chat */}
      <AnimatePresence>
        {mentorOpen && <AIMentor isOpen={mentorOpen} onClose={() => setMentorOpen(false)} selectedElement={selectedElement} />}
      </AnimatePresence>
    </div>
  );
};

export default App;
