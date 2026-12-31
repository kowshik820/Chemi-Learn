import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Element } from '../data/elements';

interface AtomModel3DProps {
  element: Element;
  size?: 'sm' | 'md' | 'lg';
}

const AtomModel3D: React.FC<AtomModel3DProps> = ({ element, size = 'md' }) => {
  const [rotation, setRotation] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isHovered) {
      const interval = setInterval(() => {
        setRotation(prev => prev + 0.5);
      }, 30);
      return () => clearInterval(interval);
    }
  }, [isHovered]);

  const sizes = {
    sm: { container: 160, nucleus: 16, electron: 4, orbitRadius: [28, 44, 60] },
    md: { container: 260, nucleus: 22, electron: 6, orbitRadius: [44, 70, 96, 120] },
    lg: { container: 340, nucleus: 28, electron: 8, orbitRadius: [56, 90, 124, 156] },
  };

  const s = sizes[size];
  const shells = element.shells;

  const getOrbitalSpeed = (index: number) => {
    const baseSpeed = 3 - index * 0.5;
    return Math.max(1, baseSpeed);
  };

  const getOrbitalTilt = (index: number) => {
    return index * 25;
  };

  const elementColors: Record<string, { nucleus: string; electron: string; orbit: string; glow: string }> = {
    'alkali-metal': { nucleus: '#ff6b6b', electron: '#ff8787', orbit: '#ff6b6b40', glow: '#ff6b6b30' },
    'alkaline-earth-metal': { nucleus: '#ffa94d', electron: '#ffb76d', orbit: '#ffa94d40', glow: '#ffa94d30' },
    'transition-metal': { nucleus: '#ffd43b', electron: '#ffe066', orbit: '#ffd43b40', glow: '#ffd43b30' },
    'post-transition-metal': { nucleus: '#69db7c', electron: '#8ce99a', orbit: '#69db7c40', glow: '#69db7c30' },
    'metalloid': { nucleus: '#38d9a9', electron: '#63e6be', orbit: '#38d9a940', glow: '#38d9a930' },
    'nonmetal': { nucleus: '#4dabf7', electron: '#74c0fc', orbit: '#4dabf740', glow: '#4dabf730' },
    'halogen': { nucleus: '#9775fa', electron: '#b197fc', orbit: '#9775fa40', glow: '#9775fa30' },
    'noble-gas': { nucleus: '#f783ac', electron: '#f8a5c5', orbit: '#f783ac40', glow: '#f783ac30' },
    'lanthanide': { nucleus: '#e599f7', electron: '#eebefa', orbit: '#e599f740', glow: '#e599f730' },
    'actinide': { nucleus: '#c2a1e8', electron: '#d0b5f0', orbit: '#c2a1e840', glow: '#c2a1e830' },
    'unknown': { nucleus: '#868e96', electron: '#adb5bd', orbit: '#868e9640', glow: '#868e9630' },
  };

  const colors = elementColors[element.category] || elementColors['unknown'];

  return (
    <div
      className="flex flex-col items-center justify-center cursor-pointer"
      style={{ width: s.container, height: s.container }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className="relative"
        style={{
          width: s.container,
          height: s.container,
          perspective: '800px',
        }}
      >
        {/* Glow effect */}
        <div
          className="absolute rounded-full"
          style={{
            width: s.container * 0.6,
            height: s.container * 0.6,
            top: '20%',
            left: '20%',
            background: `radial-gradient(circle, ${colors.glow} 0%, transparent 70%)`,
            filter: 'blur(10px)',
          }}
        />

        {/* Nucleus */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: s.nucleus,
            height: s.nucleus,
            top: `${(s.container - s.nucleus) / 2}px`,
            left: `${(s.container - s.nucleus) / 2}px`,
            background: `radial-gradient(circle at 35% 35%, ${colors.nucleus}, ${colors.nucleus}dd)`,
            boxShadow: `0 0 ${s.nucleus}px ${colors.nucleus}80, inset -2px -2px 4px rgba(0,0,0,0.3)`,
          }}
          animate={{
            scale: isHovered ? 1.2 : 1,
          }}
          transition={{ duration: 0.3 }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white font-bold" style={{ fontSize: Math.max(8, s.nucleus * 0.5) }}>
              {element.symbol}
            </span>
          </div>
        </motion.div>

        {/* Orbital shells */}
        {shells.map((electronCount, shellIndex) => {
          const radius = s.orbitRadius[shellIndex] || s.orbitRadius[s.orbitRadius.length - 1];
          const tilt = getOrbitalTilt(shellIndex);
          const speed = getOrbitalSpeed(shellIndex);
          const orbitSize = radius * 2;

          return (
            <div
              key={shellIndex}
              className="absolute"
              style={{
                width: orbitSize,
                height: orbitSize,
                top: (s.container - orbitSize) / 2,
                left: (s.container - orbitSize) / 2,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Orbit ring */}
              <motion.div
                className="absolute inset-0 rounded-full border"
                style={{
                  borderColor: colors.orbit,
                  borderWidth: 1,
                  transform: `rotateX(${tilt}deg) rotateY(${tilt * 0.5}deg)`,
                }}
              />

              {/* Electrons */}
              {Array.from({ length: electronCount }).map((_, eIndex) => {
                const angle = (360 / electronCount) * eIndex + rotation * speed;
                const radian = (angle * Math.PI) / 180;
                const x = Math.cos(radian) * radius + radius - s.electron / 2;
                const y = Math.sin(radian) * radius * 0.4 + radius - s.electron / 2;

                return (
                  <motion.div
                    key={eIndex}
                    className="absolute rounded-full"
                    style={{
                      width: s.electron,
                      height: s.electron,
                      left: x,
                      top: y,
                      background: `radial-gradient(circle at 30% 30%, ${colors.electron}, ${colors.electron}aa)`,
                      boxShadow: `0 0 ${s.electron + 2}px ${colors.electron}`,
                      zIndex: Math.sin(radian) > 0 ? 10 : 1,
                    }}
                  />
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Shell labels */}
      {size === 'lg' && (
        <div className="flex gap-3 mt-2 text-xs text-gray-400">
          {shells.map((count, i) => (
            <span key={i} className="px-2 py-0.5 rounded-full bg-gray-800/50">
              Shell {i + 1}: {count}e⁻
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default AtomModel3D;
