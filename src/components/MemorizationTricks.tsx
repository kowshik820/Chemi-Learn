import React, { useState } from 'react';

const MemorizationTricks: React.FC = () => {
  const [openTrick, setOpenTrick] = useState<number | null>(null);

  const tricks = [
    {
      title: 'First 20 Elements',
      icon: '🔤',
      mnemonic: 'Harry He Likes Beer But Clearly Cannot Not Order Fluorine Neon',
      content: `H  - Hydrogen
He - Helium
Li - Lithium
Be - Beryllium
B  - Boron
C  - Carbon
N  - Nitrogen
O  - Oxygen
F  - Fluorine
Ne - Neon
Na - Sodium
Mg - Magnesium
Al - Aluminum
Si - Silicon
P  - Phosphorus
S  - Sulfur
Cl - Chlorine
Ar - Argon
K  - Potassium
Ca - Calcium

Tip: Master these first 20 elements before moving on. They are the most common and form the foundation of chemistry.`,
    },
    {
      title: 'Group 1 - Alkali Metals',
      icon: '💥',
      mnemonic: 'LiNa Knew Ravioli Cools Fast',
      content: `Li - Lithium
Na - Sodium
K  - Potassium
Rb - Rubidium
Cs - Cesium
Fr - Francium

Tip: These metals react violently with water. The further down the group, the more reactive they become! They all have exactly 1 valence electron.`,
    },
    {
      title: 'Group 2 - Alkaline Earth Metals',
      icon: '🌍',
      mnemonic: 'Big Men Can Start Bar Races',
      content: `Be - Beryllium
Mg - Magnesium
Ca - Calcium
Sr - Strontium
Ba - Barium
Ra - Radium

Tip: These are less reactive than Group 1 but still very reactive. They all have 2 valence electrons.`,
    },
    {
      title: 'Group 17 - Halogens',
      icon: '🧪',
      mnemonic: 'Fierce Cats Bring In Ants',
      content: `F  - Fluorine
Cl - Chlorine
Br - Bromine
I  - Iodine
At - Astatine

Tip: Halogens means "salt-formers." They all have 7 valence electrons and desperately want just ONE more to be stable. Fluorine is the most reactive of ALL elements!`,
    },
    {
      title: 'Group 18 - Noble Gases',
      icon: '👑',
      mnemonic: 'He Never Arrived; Karen X-rayed Ron',
      content: `He - Helium
Ne - Neon
Ar - Argon
Kr - Krypton
Xe - Xenon
Rn - Radon

Tip: These gases have FULL outer shells (8 electrons, or 2 for Helium), so they barely react with anything. They are the most stable elements.`,
    },
    {
      title: 'First 10 Elements Quick Trick',
      icon: '⚡',
      mnemonic: 'Little Bears Catch Nine Fat Newts',
      content: `Li - Lithium (3)
Be - Beryllium (4)
B  - Boron (5)
C  - Carbon (6)
N  - Nitrogen (7)
O  - Oxygen (8)
F  - Fluorine (9)
Ne - Neon (10)

Tip: These 8 elements (plus H and He) make up almost everything you interact with daily. Learn them well!`,
    },
    {
      title: 'Transition Metals (Period 4)',
      icon: '⚙️',
      mnemonic: 'Scary Tigers Vampires Crave Meat From Cool New Cafes',
      content: `Sc - Scandium (21)
Ti - Titanium (22)
V  - Vanadium (23)
Cr - Chromium (24)
Mn - Manganese (25)
Fe - Iron (26)
Co - Cobalt (27)
Ni - Nickel (28)
Cu - Copper (29)
Zn - Zinc (30)

Tip: These metals are the backbone of modern industry. Notice Iron, Cobalt, and Nickel are right in the middle - they are the most common.`,
    },
    {
      title: 'Electron Shell Rule',
      icon: '⚛️',
      mnemonic: '2-8-8-18-18-32',
      content: `Maximum electrons per shell:
Shell 1 (K): 2 electrons
Shell 2 (L): 8 electrons
Shell 3 (M): 18 electrons
Shell 4 (N): 32 electrons

The magic number 8: Elements want 8 electrons in their outer shell (octet rule).
- Group 1 loses 1 electron (has 1, wants 8 in the shell below)
- Group 17 gains 1 electron (has 7, wants 8)
- Group 18 already has 8 (stable!)`,
    },
    {
      title: 'Metals vs Nonmetals',
      icon: '🗺️',
      mnemonic: 'The Staircase Line',
      content: `Imagine a staircase starting from Boron (B) going down to Astatine (At):

Everything to the LEFT is a METAL
Everything to the RIGHT is a NONMETAL
Elements ON the staircase are METALLOIDS

Metalloids: Boron, Silicon, Germanium, Arsenic, Antimony, Tellurium

Metalloids have properties of BOTH metals and nonmetals!`,
    },
    {
      title: 'Latin Names for Common Symbols',
      icon: '📜',
      mnemonic: 'Know the Latin origins',
      content: `Some element symbols come from their Latin names:
Na (Sodium) = Natrium
K  (Potassium) = Kalium
Fe (Iron) = Ferrum
Cu (Copper) = Cuprum
Ag (Silver) = Argentum
Au (Gold) = Aurum
Hg (Mercury) = Hydrargyrum
Pb (Lead) = Plumbum
Sn (Tin) = Stannum
Sb (Antimony) = Stibium
W  (Tungsten) = Wolfram

This is why the symbols don't always match the English name!`,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto mt-6 sm:mt-8">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">🧠</span>
        <h3 className="text-lg sm:text-xl font-bold text-white">Tricks to Memorize the Periodic Table</h3>
      </div>
      <p className="text-xs text-gray-400 mb-4">Click any trick to reveal the mnemonic and explanation</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tricks.map((trick, i) => (
          <div key={i} className="rounded-xl border border-gray-700/30 overflow-hidden bg-gray-800/30 hover:bg-gray-800/40 transition-colors">
            <button
              onClick={() => setOpenTrick(openTrick === i ? null : i)}
              className="w-full p-3 sm:p-4 text-left"
            >
              <div className="flex items-start gap-3">
                <span className="text-xl sm:text-2xl flex-shrink-0">{trick.icon}</span>
                <div className="min-w-0">
                  <span className="text-sm font-semibold text-white">{trick.title}</span>
                  <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 italic leading-tight">{trick.mnemonic}</p>
                </div>
              </div>
            </button>

            {openTrick === i && (
              <div className="px-3 sm:px-4 pb-3 sm:pb-4 border-t border-gray-700/30 pt-3">
                <pre className="whitespace-pre-wrap text-xs sm:text-sm text-gray-300 leading-relaxed font-sans">
                  {trick.content}
                </pre>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MemorizationTricks;
