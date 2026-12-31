import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Element, elementColors, categoryLabels } from '../data/elements';
import AtomModel3D from './AtomModel3D';
import { X, Zap, Droplets, Thermometer, Atom, Scale, Flame, BookOpen, Lightbulb, Clock, Users } from 'lucide-react';

interface ElementDetailProps {
  element: Element;
  onClose: () => void;
  onAskMentor: (question: string) => void;
}

const ElementDetail: React.FC<ElementDetailProps> = ({ element, onClose, onAskMentor }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'atom' | 'facts'>('overview');

  const color = elementColors[element.category] || '#868e96';
  const categoryLabel = categoryLabels[element.category] || element.category;

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: BookOpen },
    { id: 'atom' as const, label: 'Atom Model', icon: Atom },
    { id: 'facts' as const, label: 'Fun Facts', icon: Lightbulb },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-gray-700/50 overflow-hidden shadow-2xl max-h-[500px] overflow-y-auto"
    >
      {/* Header */}
      <div
        className="relative p-4 sm:p-6"
        style={{
          background: `linear-gradient(135deg, ${color}20 0%, ${color}05 100%)`,
        }}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-2 rounded-full bg-gray-800/50 hover:bg-gray-700/50 text-gray-400 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Big Symbol */}
          <motion.div
            className="relative"
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.5 }}
          >
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl font-bold text-white shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${color}, ${color}cc)`,
                boxShadow: `0 0 30px ${color}40`,
              }}
            >
              {element.symbol}
            </div>
            <div className="absolute -bottom-1 -right-1 bg-gray-900 rounded-lg px-2 py-0.5 text-xs text-gray-400 border border-gray-700">
              #{element.number}
            </div>
          </motion.div>

          <div className="flex-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">{element.name}</h2>
            <p className="text-sm text-gray-400 mt-0.5">{categoryLabel} - Atomic Mass: {element.mass} u</p>
            <div className="flex items-center gap-2 mt-2">
              <span
                className="px-2 py-0.5 rounded-full text-xs font-medium"
                style={{ backgroundColor: `${color}30`, color: color }}
              >
                {element.phase} at Room Temperature
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700/50 px-4 sm:px-6">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'text-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
            style={{
              borderColor: activeTab === tab.id ? color : 'transparent',
            }}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <p className="text-gray-300 text-sm leading-relaxed">{element.description}</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <PropertyCard icon={Scale} label="Atomic Mass" value={`${element.mass} u`} color={color} />
                <PropertyCard icon={Zap} label="Electronegativity" value={element.electronegativity?.toString() || 'N/A'} color={color} />
                <PropertyCard icon={Droplets} label="Density" value={element.density ? `${element.density} g/cm3` : 'N/A'} color={color} />
                <PropertyCard icon={Thermometer} label="Melting Point" value={element.meltingPoint !== null ? `${element.meltingPoint} deg C` : 'N/A'} color={color} />
                <PropertyCard icon={Flame} label="Boiling Point" value={element.boilingPoint !== null ? `${element.boilingPoint} deg C` : 'N/A'} color={color} />
                <PropertyCard icon={Clock} label="Discovered" value={element.discoveryYear?.toString() || 'Ancient'} color={color} />
              </div>

              <div className="bg-gray-800/50 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-white mb-2">Electron Configuration</h4>
                <code className="text-base font-mono" style={{ color }}>{element.electronConfig}</code>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {element.shells.map((count, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full text-xs bg-gray-700/50 text-gray-300">
                      Shell {i + 1}: {count}e
                    </span>
                  ))}
                </div>
                <div className="mt-2 text-xs text-gray-400">
                  Oxidation States: {element.oxidationStates.join(', ')}
                </div>
              </div>

              {element.discoveredBy && (
                <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-800/30 rounded-lg p-3">
                  <Users size={14} />
                  <span>Discovered by <strong className="text-gray-300">{element.discoveredBy}</strong>{element.discoveryYear ? ` in ${element.discoveryYear}` : ''}</span>
                </div>
              )}

              <button
                onClick={() => onAskMentor(`Tell me more about ${element.name}`)}
                className="w-full py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
                style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
              >
                Ask ChemiBot about {element.name}
              </button>
            </motion.div>
          )}

          {activeTab === 'atom' && (
            <motion.div
              key="atom"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col items-center space-y-4"
            >
              <AtomModel3D element={element} size="lg" />

              <div className="w-full space-y-2 mt-4">
                <h4 className="text-sm font-semibold text-white">Atomic Structure Breakdown</h4>
                <div className="bg-gray-800/50 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Protons</span>
                    <span className="text-white font-mono">{element.number}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Neutrons (most common)</span>
                    <span className="text-white font-mono">{Math.round(element.mass) - element.number}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Electrons</span>
                    <span className="text-white font-mono">{element.number}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Electron Shells</span>
                    <span className="text-white font-mono">{element.shells.length}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Valence Electrons</span>
                    <span className="text-white font-mono">{element.shells[element.shells.length - 1]}</span>
                  </div>
                </div>

                <div className="bg-gray-800/50 rounded-xl p-4">
                  <h5 className="text-xs font-semibold text-gray-400 mb-2">Electron Shell Distribution</h5>
                  <div className="flex items-end gap-1 h-24">
                    {element.shells.map((count, i) => {
                      const maxShell = Math.max(...element.shells);
                      const height = (count / maxShell) * 100;
                      const shellLabels = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[10px] text-gray-400">{count}</span>
                          <motion.div
                            className="w-full rounded-t-sm"
                            style={{
                              height: `${height}%`,
                              backgroundColor: color,
                            }}
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ delay: i * 0.1, duration: 0.5 }}
                          />
                          <span className="text-[9px] text-gray-500">{shellLabels[i]}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'facts' && (
            <motion.div
              key="facts"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div
                className="rounded-xl p-4 sm:p-5"
                style={{ background: `linear-gradient(135deg, ${color}15, ${color}05)` }}
              >
                <div className="flex items-start gap-3">
                  <Lightbulb size={24} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-white mb-1">Fun Fact</h4>
                    <p className="text-gray-300 text-sm leading-relaxed">{element.funFact}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800/50 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-white mb-3">Quick Stats</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Atomic Number</span>
                    <span className="text-white">{element.number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Period</span>
                    <span className="text-white">{element.row <= 7 ? element.row : element.row === 9 ? 6 : 7}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Group</span>
                    <span className="text-white">{element.col}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Block</span>
                    <span className="text-white">
                      {element.col <= 2 ? 's-block' : element.col >= 13 ? 'p-block' : element.row >= 9 ? 'f-block' : 'd-block'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Valence Electrons</span>
                    <span className="text-white">{element.shells[element.shells.length - 1]}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800/50 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-white mb-3">Where You Will Find It</h4>
                <p className="text-gray-300 text-sm leading-relaxed">{element.description}</p>
              </div>

              <button
                onClick={() => onAskMentor(`Tell me more interesting facts about ${element.name}`)}
                className="w-full py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
                style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
              >
                Ask ChemiBot for more facts
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const PropertyCard: React.FC<{
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
}> = ({ icon: Icon, label, value, color }) => (
  <div className="bg-gray-800/50 rounded-xl p-3">
    <div className="flex items-center gap-1.5 mb-1">
      <Icon size={12} style={{ color }} />
      <span className="text-[10px] text-gray-500 uppercase tracking-wide">{label}</span>
    </div>
    <p className="text-sm font-semibold text-white truncate">{value}</p>
  </div>
);

export default ElementDetail;
