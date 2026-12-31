import React from 'react';
import { motion } from 'framer-motion';
import { Element, elementColors, categoryLabels, elements } from '../data/elements';

interface PeriodicTableProps {
  selectedElement: Element | null;
  onSelectElement: (element: Element) => void;
  highlightedElement: Element | null;
}

const PeriodicTable: React.FC<PeriodicTableProps> = ({ selectedElement, onSelectElement, highlightedElement }) => {
  const elementMap: Record<number, Element> = {};
  elements.forEach(e => { elementMap[e.number] = e; });

  const renderElement = (element: Element | null) => {
    if (!element) {
      return <div className="w-full h-full" />;
    }

    const isSelected = selectedElement?.number === element.number;
    const isHighlighted = highlightedElement?.number === element.number;
    const color = elementColors[element.category] || '#868e96';

    return (
      <motion.button
        className={`relative w-full h-full rounded-sm flex flex-col items-center justify-center p-0.5
          ${isSelected ? 'ring-2 ring-white scale-110 z-20' : isHighlighted ? 'ring-2 ring-white/60 scale-105 z-10' : 'hover:ring-1 hover:ring-white/30 hover:scale-105 hover:z-10'}
          transition-all duration-150 cursor-pointer`}
        style={{
          background: `${color}25`,
          borderLeft: `2px solid ${color}`,
        }}
        onClick={() => onSelectElement(element)}
        whileHover={{ scale: 1.1, zIndex: 20 }}
        whileTap={{ scale: 0.9 }}
      >
        <div className="text-[5px] sm:text-[7px] text-gray-400 leading-none">{element.number}</div>
        <div className="text-[10px] sm:text-sm font-bold leading-tight" style={{ color }}>{element.symbol}</div>
        <div className="text-[4px] sm:text-[6px] text-gray-300 truncate w-full text-center leading-none hidden sm:block">{element.name}</div>
        <div className="text-[4px] text-gray-500 leading-none">{element.mass.toFixed(1)}</div>
      </motion.button>
    );
  };

  const renderCell = (value: number | string | null, key: string) => {
    if (value === null) {
      return <div key={key} className="aspect-square" />;
    }
    if (typeof value === 'string') {
      return (
        <div
          key={key}
          className="aspect-square flex items-center justify-center text-[7px] sm:text-[9px] text-gray-500 font-medium"
        >
          {value}
        </div>
      );
    }
    return (
      <div key={key} className="aspect-square">
        {renderElement(elementMap[value] || null)}
      </div>
    );
  };

  // Row definitions: array of (number | string | null)[]
  const tableLayout: (number | string | null)[][] = [
    // Row 1
    [1, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 2],
    // Row 2
    [3, 4, null, null, null, null, null, null, null, null, null, null, 5, 6, 7, 8, 9, 10],
    // Row 3
    [11, 12, null, null, null, null, null, null, null, null, null, null, 13, 14, 15, 16, 17, 18],
    // Row 4
    [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36],
    // Row 5
    [37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54],
    // Row 6
    [55, 56, '57-71', 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86],
    // Row 7
    [87, 88, '89-103', 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118],
  ];

  const lanthanides = [57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71];
  const actinides = [89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103];

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="min-w-[650px]">
        {/* Main table */}
        <div className="grid gap-px" style={{ gridTemplateColumns: 'repeat(18, 1fr)' }}>
          {tableLayout.map((row, rowIndex) => (
            <React.Fragment key={rowIndex}>
              {row.map((cell, colIndex) => renderCell(cell, `r${rowIndex}-c${colIndex}`))}
            </React.Fragment>
          ))}

          {/* Spacer */}
          <div style={{ gridColumn: '1 / -1', height: '6px' }} />

          {/* Lanthanides row */}
          <div className="col-span-3 flex items-center justify-end pr-1">
            <span className="text-[7px] sm:text-[8px] text-purple-400 font-medium">Lanthanides</span>
          </div>
          {lanthanides.map((num, i) => (
            <div key={`lan-${i}`} className="aspect-square">
              {renderElement(elementMap[num] || null)}
            </div>
          ))}
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={`lanfill-${i}`} className="aspect-square" />
          ))}

          {/* Actinides row */}
          <div className="col-span-3 flex items-center justify-end pr-1">
            <span className="text-[7px] sm:text-[8px] text-purple-400 font-medium">Actinides</span>
          </div>
          {actinides.map((num, i) => (
            <div key={`act-${i}`} className="aspect-square">
              {renderElement(elementMap[num] || null)}
            </div>
          ))}
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={`actfill-${i}`} className="aspect-square" />
          ))}
        </div>
      </div>
    </div>
  );
};

export const CategoryLegend: React.FC<{ onHover: (el: Element | null) => void }> = ({ onHover }) => {
  const categories = Object.entries(categoryLabels);

  return (
    <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center mt-3 sm:mt-4">
      {categories.map(([key, label]) => {
        const color = elementColors[key] || '#868e96';
        const sampleEl = elements.find(e => e.category === key);
        return (
          <div
            key={key}
            className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md bg-gray-800/50 cursor-pointer hover:bg-gray-700/50 transition-colors"
            onMouseEnter={() => sampleEl && onHover(sampleEl)}
            onMouseLeave={() => onHover(null)}
          >
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-sm" style={{ backgroundColor: color }} />
            <span className="text-[9px] sm:text-xs text-gray-300">{label}</span>
          </div>
        );
      })}
    </div>
  );
};

export default PeriodicTable;
