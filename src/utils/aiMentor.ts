import { Element } from '../data/elements';

interface AIResponse {
  content: string;
  relatedElement?: Element;
}

// Import all elements
import { elements } from '../data/elements';

function generateAIResponse(input: string): AIResponse {
  const lowerInput = input.toLowerCase().trim();

  // Check for element mentions first
  const mentionedElements = findMentionedElements(lowerInput);

  // Handle element-specific queries
  if (mentionedElements.length >= 2 && /(?:compar|differ|versus|vs |between|and)/.test(lowerInput)) {
    return generateComparison(mentionedElements[0], mentionedElements[1]);
  }

  if (mentionedElements.length >= 1) {
    const el = mentionedElements[0];

    if (/electron config|electron arrangement|orbital/.test(lowerInput)) {
      return generateElectronConfigResponse(el);
    }
    if (/mass|weight|atomic mass|atomic weight/.test(lowerInput)) {
      return generateMassResponse(el);
    }
    if (/discover|history|who found|who discover|when.*discover/.test(lowerInput)) {
      return generateDiscoveryResponse(el);
    }
    if (/react|reaction|reactive/.test(lowerInput)) {
      return generateReactivityResponse(el);
    }
    if (/use|used for|application|practical|everyday/.test(lowerInput)) {
      return generateUsesResponse(el);
    }
    if (/fun fact|interesting|cool|did you know|trivia/.test(lowerInput)) {
      return generateFunFactResponse(el);
    }
    if (/more|tell me (more|everything)|all about|details/.test(lowerInput)) {
      return generateDetailedResponse(el);
    }

    return generateElementResponse(el);
  }

  // Handle general chemistry concepts
  const conceptResponse = handleChemistryConcept(lowerInput);
  if (conceptResponse) return conceptResponse;

  // Handle greetings
  const greetingResponse = handleGreeting(lowerInput);
  if (greetingResponse) return greetingResponse;

  // Handle thanks/goodbye
  if (/^(thanks|thank you|thx|ty)\b/.test(lowerInput)) {
    return { content: "You're welcome! Feel free to ask me about any element or chemistry concept. I'm here to help you learn!" };
  }

  if (/^(bye|goodbye|see you|got to go)/.test(lowerInput)) {
    return { content: "Goodbye! Keep exploring chemistry and don't hesitate to come back with more questions. Happy learning!" };
  }

  // Default response
  return {
    content: `I can help you learn about chemistry! Here are some things you can ask me:

Ask about any element: "Tell me about Carbon" or "What is Helium?"
Ask about properties: "What is the electron configuration of Oxygen?"
Compare elements: "Compare sodium and potassium"
Learn concepts: "What is electronegativity?" or "Explain chemical bonding"
Fun facts: "Tell me a fun chemistry fact"

You can also click on any element in the periodic table and I'll tell you all about it!`,
  };
}

function generateElementResponse(el: Element): AIResponse {
  const categoryLabel = getCategoryLabel(el.category);

  let response = `${el.name} (${el.symbol}) is a ${categoryLabel.toLowerCase()} with atomic number ${el.number}.\n\n`;

  response += `It has an atomic mass of ${el.mass} and its electron configuration is ${el.electronConfig}.\n\n`;

  if (el.phase === 'Gas') {
    response += `At room temperature, ${el.name} exists as a gas. `;
  } else if (el.phase === 'Liquid') {
    response += `At room temperature, ${el.name} is one of only two elements that is liquid. `;
  } else {
    response += `At room temperature, ${el.name} is a solid. `;
  }

  if (el.electronegativity !== null) {
    response += `Its electronegativity is ${el.electronegativity}, which measures how strongly it attracts electrons in a bond. `;
  }

  response += `${el.description}\n\n`;

  response += `Fun fact: ${el.funFact}`;

  return { content: response, relatedElement: el };
}

function generateDetailedResponse(el: Element): AIResponse {
  const categoryLabel = getCategoryLabel(el.category);
  const valenceElectrons = el.shells[el.shells.length - 1];

  let response = `Here is a detailed overview of ${el.name} (${el.symbol}):\n\n`;

  response += `Basic Properties:\n`;
  response += `• Atomic number: ${el.number} (this means it has ${el.number} protons and ${el.number} electrons)\n`;
  response += `• Atomic mass: ${el.mass}\n`;
  response += `• Category: ${categoryLabel}\n`;
  response += `• Phase at room temperature: ${el.phase}\n`;

  if (el.electronegativity !== null) {
    response += `• Electronegativity: ${el.electronegativity}\n`;
  }
  if (el.density !== null) {
    response += `• Density: ${el.density} g/cm³\n`;
  }
  if (el.meltingPoint !== null) {
    response += `• Melting point: ${el.meltingPoint}°C\n`;
  }
  if (el.boilingPoint !== null) {
    response += `• Boiling point: ${el.boilingPoint}°C\n`;
  }

  response += `\nAtomic Structure:\n`;
  response += `• Electron configuration: ${el.electronConfig}\n`;
  response += `• Valence electrons: ${valenceElectrons}\n`;
  response += `• Electron shells: ${el.shells.join(', ')}\n`;
  response += `• Oxidation states: ${el.oxidationStates.join(', ')}\n`;

  response += `\n${el.description}\n\n`;
  response += `Fun fact: ${el.funFact}`;

  return { content: response, relatedElement: el };
}

function generateElectronConfigResponse(el: Element): AIResponse {
  const valenceElectrons = el.shells[el.shells.length - 1];

  let response = `${el.name} (${el.symbol}) has the electron configuration ${el.electronConfig}.\n\n`;

  response += `Electron shell breakdown:\n`;
  const shellNames = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];
  el.shells.forEach((count, i) => {
    response += `• ${shellNames[i]} shell (shell ${i + 1}): ${count} electrons\n`;
  });

  response += `\nIt has ${valenceElectrons} valence electron${valenceElectrons > 1 ? 's' : ''} in its outermost shell.\n\n`;

  // Explain reactivity based on valence electrons
  if (valenceElectrons === 1) {
    response += `With only 1 valence electron, ${el.name} tends to lose that electron easily, making it very reactive. It forms +1 ions.`;
  } else if (valenceElectrons === 2) {
    response += `With 2 valence electrons, ${el.name} tends to lose both electrons in reactions, forming +2 ions.`;
  } else if (valenceElectrons === 7) {
    response += `With 7 valence electrons, ${el.name} needs just one more to fill its outer shell. This makes it highly reactive as it strongly attracts electrons from other atoms.`;
  } else if (valenceElectrons === 8 || (el.shells.length === 1 && valenceElectrons === 2)) {
    response += `With a full outer shell, ${el.name} is very stable and generally does not react with other elements. This is why it is classified as a noble gas.`;
  } else if (valenceElectrons >= 3 && valenceElectrons <= 6) {
    response += `With ${valenceElectrons} valence electrons, ${el.name} typically shares electrons with other atoms to form covalent bonds, or can gain/lose electrons depending on the reaction.`;
  }

  return { content: response, relatedElement: el };
}

function generateMassResponse(el: Element): AIResponse {
  let response = `The atomic mass of ${el.name} (${el.symbol}) is ${el.mass}.\n\n`;

  response += `This means that one mole of ${el.name} weighs ${el.mass} grams. `;

  const timesHeavier = (el.mass / 1.008).toFixed(1);
  response += `It is about ${timesHeavier} times heavier than hydrogen, the lightest element.\n\n`;

  response += `Atomic mass represents the weighted average of all naturally occurring isotopes of the element. For ${el.name}, the most common isotope has ${Math.round(el.mass) - el.number} neutrons in its nucleus along with ${el.number} protons.`;

  return { content: response, relatedElement: el };
}

function generateDiscoveryResponse(el: Element): AIResponse {
  let response = `${el.name} (${el.symbol}) was discovered by ${el.discoveredBy}`;

  if (el.discoveryYear) {
    response += ` in ${el.discoveryYear}`;
  } else {
    response += ` in ancient times`;
  }

  response += `.\n\n`;

  if (!el.discoveryYear) {
    response += `Because it has been known since ancient times, the exact details of its discovery are lost to history. Ancient civilizations used ${el.name.toLowerCase()} long before modern chemistry existed.\n\n`;
  } else if (el.discoveryYear < 1800) {
    response += `This was discovered during the early days of chemistry, before Dmitri Mendeleev created the periodic table in 1869.\n\n`;
  } else if (el.discoveryYear < 1900) {
    response += `This was discovered during the golden age of chemistry, when the periodic table was being developed and many new elements were being identified.\n\n`;
  } else if (el.discoveryYear < 2000) {
    response += `This was a modern discovery, made possible by advanced laboratory techniques and particle accelerators.\n\n`;
  } else {
    response += `This is a very recent discovery, made using cutting-edge particle accelerator technology in the 21st century.\n\n`;
  }

  response += `${el.description}\n\n`;
  response += `Fun fact: ${el.funFact}`;

  return { content: response, relatedElement: el };
}

function generateReactivityResponse(el: Element): AIResponse {
  const categoryLabel = getCategoryLabel(el.category);
  const valenceElectrons = el.shells[el.shells.length - 1];

  let response = `${el.name} (${el.symbol}) is a ${categoryLabel.toLowerCase()}.\n\n`;

  if (el.category === 'alkali-metal') {
    response += `As an alkali metal, ${el.name} is highly reactive. It has just ${valenceElectrons} valence electron and desperately wants to lose it to achieve a stable configuration.\n\n`;
    response += `${el.name} reacts vigorously with water, producing hydrogen gas and heat. It must be stored under oil to prevent it from reacting with air or moisture.\n\n`;
    if (el.number > 11) {
      response += `Among the alkali metals, ${el.name} is more reactive than lighter ones like lithium and sodium because its valence electron is further from the nucleus and easier to remove.`;
    } else {
      response += `Lithium is actually the least reactive of the alkali metals, though still quite reactive compared to most elements.`;
    }
  } else if (el.category === 'noble-gas') {
    response += `As a noble gas, ${el.name} has a full outer electron shell, making it extremely stable and generally non-reactive.\n\n`;
    response += `Noble gases rarely form compounds because they already have the ideal number of electrons. However, heavier noble gases like xenon and krypton can form compounds under extreme conditions.`;
  } else if (el.category === 'halogen') {
    response += `As a halogen, ${el.name} is highly reactive. It has ${valenceElectrons} valence electrons and needs just one more to complete its outer shell.\n\n`;
    response += `Halogens are among the most reactive nonmetals. ${el.name} readily accepts electrons from other elements to form compounds like salts.`;
  } else if (el.category === 'transition-metal') {
    response += `As a transition metal, ${el.name} is moderately reactive. Transition metals can form multiple oxidation states, meaning they can lose different numbers of electrons depending on the reaction.\n\n`;
    response += `Many transition metals are relatively stable in air but will react with acids. Some, like gold and platinum, are very unreactive and resistant to corrosion.`;
  } else {
    response += `${el.name} has ${valenceElectrons} valence electron${valenceElectrons > 1 ? 's' : ''}, which determines its reactivity.\n\n`;
    response += `Its reactivity depends on how easily it can achieve a stable electron configuration, typically by gaining, losing, or sharing electrons.`;
  }

  return { content: response, relatedElement: el };
}

function generateUsesResponse(el: Element): AIResponse {
  let response = `${el.name} (${el.symbol}) has many important uses:\n\n`;

  response += `${el.description}\n\n`;

  // Add specific use examples
  if (el.number === 1) response += `Hydrogen is used as rocket fuel, in the production of ammonia for fertilizer, and in fuel cells for clean energy.`;
  else if (el.number === 6) response += `Carbon is the basis of all life. It is found in fossil fuels, plastics, steel production, and forms diamond and graphite.`;
  else if (el.number === 7) response += `Nitrogen is used in fertilizer production, food preservation (packaging), and liquid nitrogen is used in cryogenics.`;
  else if (el.number === 8) response += `Oxygen is essential for breathing, medical treatment, steel production, and water treatment.`;
  else if (el.number === 26) response += `Iron is the most widely used metal. It is the main component of steel, used in construction, vehicles, and machinery.`;
  else if (el.number === 29) response += `Copper is used in electrical wiring, plumbing, electronics, and making alloys like brass and bronze.`;
  else if (el.number === 47) response += `Silver is used in jewelry, electronics, photography, mirrors, and as an antimicrobial agent.`;
  else if (el.number === 79) response += `Gold is used in jewelry, electronics (connectors), dentistry, and as a financial reserve. It does not corrode.`;
  else if (el.number === 14) response += `Silicon is the foundation of the electronics industry. It is used in computer chips, solar cells, and glass.`;
  else response += `${el.name} finds applications in various industries and scientific research based on its unique chemical and physical properties.`;

  response += `\n\nFun fact: ${el.funFact}`;

  return { content: response, relatedElement: el };
}

function generateFunFactResponse(el: Element): AIResponse {
  let response = `Here is a fun fact about ${el.name} (${el.symbol}):\n\n`;
  response += el.funFact + '\n\n';
  response += `${el.description}`;

  return { content: response, relatedElement: el };
}

function generateComparison(el1: Element, el2: Element): AIResponse {
  let response = `Here is a comparison of ${el1.name} (${el1.symbol}) and ${el2.name} (${el2.symbol}):\n\n`;

  response += `${el1.name} (atomic number ${el1.number}):\n`;
  response += `• Category: ${getCategoryLabel(el1.category)}\n`;
  response += `• Atomic mass: ${el1.mass}\n`;
  response += `• Valence electrons: ${el1.shells[el1.shells.length - 1]}\n`;
  if (el1.electronegativity !== null) response += `• Electronegativity: ${el1.electronegativity}\n`;
  if (el1.meltingPoint !== null) response += `• Melting point: ${el1.meltingPoint}°C\n`;

  response += `\n${el2.name} (atomic number ${el2.number}):\n`;
  response += `• Category: ${getCategoryLabel(el2.category)}\n`;
  response += `• Atomic mass: ${el2.mass}\n`;
  response += `• Valence electrons: ${el2.shells[el2.shells.length - 1]}\n`;
  if (el2.electronegativity !== null) response += `• Electronegativity: ${el2.electronegativity}\n`;
  if (el2.meltingPoint !== null) response += `• Melting point: ${el2.meltingPoint}°C\n`;

  response += '\nKey differences:\n';

  if (el1.category === el2.category) {
    response += `Both are ${getCategoryLabel(el1.category).toLowerCase()}s, so they share similar chemical properties. `;

    // Compare within same group
    if (el1.shells.length !== el2.shells.length) {
      const bigger = el1.shells.length > el2.shells.length ? el1 : el2;
      const smaller = el1.shells.length < el2.shells.length ? el1 : el2;
      response += `${bigger.name} has more electron shells than ${smaller.name}, making it larger and more reactive (for metals) or less reactive (for nonmetals).`;
    }
  } else {
    response += `They belong to different categories, so they behave quite differently. `;
    response += `${el1.name} is a ${getCategoryLabel(el1.category).toLowerCase()} while ${el2.name} is a ${getCategoryLabel(el2.category).toLowerCase()}.`;
  }

  return { content: response };
}

// Handle general chemistry concepts
function handleChemistryConcept(input: string): AIResponse | null {
  if (/what is (the )?electronegativity|explain electronegativity|define electronegativity/.test(input)) {
    return {
      content: `Electronegativity is a measure of how strongly an atom attracts electrons when it forms a chemical bond with another atom.

The scale ranges from about 0.7 to 4.0. Fluorine has the highest electronegativity at 4.0, making it the most "electron-hungry" element. Francium has the lowest at 0.7.

Trends on the periodic table:
• Electronegativity increases as you go from left to right across a row
• Electronegativity decreases as you go from top to bottom down a column

Why it matters: The difference in electronegativity between two atoms determines the type of bond they form. A large difference creates an ionic bond (one atom takes electrons), while a small difference creates a covalent bond (atoms share electrons).

For example, in table salt (NaCl), chlorine has a much higher electronegativity than sodium, so chlorine pulls the electron away completely, creating an ionic bond.`,
    };
  }

  if (/what is (a )?valence electron|explain valence electron|define valence/.test(input)) {
    return {
      content: `Valence electrons are the electrons in the outermost shell of an atom. These are the electrons involved in chemical bonding and reactions.

Why valence electrons matter:
• They determine how an element reacts chemically
• Elements with the same number of valence electrons behave similarly
• Atoms want to achieve a full outer shell (usually 8 electrons)

The number of valence electrons corresponds to the group number:
• Group 1: 1 valence electron (hydrogen, lithium, sodium)
• Group 2: 2 valence electrons (beryllium, magnesium, calcium)
• Group 13: 3 valence electrons (boron, aluminum)
• Group 14: 4 valence electrons (carbon, silicon)
• Group 15: 5 valence electrons (nitrogen, phosphorus)
• Group 16: 6 valence electrons (oxygen, sulfur)
• Group 17: 7 valence electrons (fluorine, chlorine)
• Group 18: 8 valence electrons (helium has 2)

This is why elements in the same column of the periodic table have similar properties.`,
    };
  }

  if (/what is (ionization energy|ionisation energy)|explain ionization/.test(input)) {
    return {
      content: `Ionization energy is the amount of energy required to remove an electron from an atom.

Think of it as a measure of how tightly an atom holds onto its electrons. High ionization energy means the atom holds electrons tightly. Low ionization energy means electrons come off easily.

Trends on the periodic table:
• Ionization energy increases from left to right (atoms get smaller, electrons held tighter)
• Ionization energy decreases from top to bottom (electrons are further from the nucleus)

Helium has the highest ionization energy at 2372 kJ/mol, making it very stable. Cesium has one of the lowest at 376 kJ/mol, making it very reactive.

This is why noble gases do not react easily, while alkali metals react explosively.`,
    };
  }

  if (/what is (the )?atomic radius|explain atomic size|how big (is|are) atom/.test(input)) {
    return {
      content: `Atomic radius is a measure of the size of an atom, defined as half the distance between the nuclei of two identical atoms bonded together.

Trends on the periodic table:
• Atomic radius decreases from left to right across a row (more protons pull electrons closer)
• Atomic radius increases from top to bottom down a column (more electron shells)

The largest naturally occurring atom is cesium. The smallest is helium.

To give you a sense of scale: if an atom were the size of a football stadium, the nucleus would be about the size of a marble at the center. Most of the atom is empty space!`,
    };
  }

  if (/periodic trend|trend in the periodic|how (do|does).*trend|explain (the )?trend/.test(input)) {
    return {
      content: `Periodic trends are patterns in element properties that repeat across the periodic table. Understanding these trends is key to predicting how elements behave.

Going across a row (left to right):
• Atomic radius decreases
• Electronegativity increases
• Ionization energy increases
• Elements become less metallic

Going down a column (top to bottom):
• Atomic radius increases
• Electronegativity decreases
• Ionization energy decreases
• Elements become more metallic

These trends exist because of two competing factors: nuclear charge (number of protons) and electron shielding (inner electrons blocking the pull of the nucleus).

As you add protons across a row, the nucleus pulls harder on the electrons, shrinking the atom. As you add shells going down, the outer electrons are further away and more shielded, making the atom larger.`,
    };
  }

  if (/what is (a )?chemical bond|explain (chemical )?bond|types of bond/.test(input)) {
    return {
      content: `Chemical bonds are the forces that hold atoms together. There are three main types:

Ionic bonds form when one atom gives electrons to another. This happens between metals and nonmetals. For example, in table salt (NaCl), sodium gives its electron to chlorine. Both atoms become charged ions that attract each other. Ionic compounds form crystal structures and dissolve easily in water.

Covalent bonds form when atoms share electrons. This happens between nonmetals. For example, in water (H2O), oxygen shares electrons with two hydrogen atoms. Covalent bonds can form molecules of almost any size, from simple water to complex DNA.

Metallic bonds form between metal atoms. The electrons form a "sea" that flows freely among all the atoms. This is why metals conduct electricity and can be bent without breaking.

A simple rule: if the electronegativity difference between two atoms is large (greater than 1.7), they form an ionic bond. If the difference is small (less than 1.7), they form a covalent bond.`,
    };
  }

  if (/what is (an )?isotope|explain isotope/.test(input)) {
    return {
      content: `Isotopes are different forms of the same element that have the same number of protons but different numbers of neutrons.

For example, carbon has three naturally occurring isotopes:
• Carbon-12: 6 protons, 6 neutrons (most common, about 99%)
• Carbon-13: 6 protons, 7 neutrons (about 1%)
• Carbon-14: 6 protons, 8 neutrons (trace amounts, radioactive)

All three are carbon because they all have 6 protons. They behave almost identically in chemical reactions.

Practical uses:
• Carbon-14 is used to date ancient artifacts and fossils
• Radioactive isotopes are used in medical imaging and cancer treatment
• Uranium-235 is used as fuel in nuclear reactors

The atomic mass you see on the periodic table is actually a weighted average of all the naturally occurring isotopes of that element.`,
    };
  }

  if (/what (are|is) noble gas|explain noble gas|group 18/.test(input)) {
    return {
      content: `Noble gases are the elements in Group 18 of the periodic table: helium, neon, argon, krypton, xenon, radon, and oganesson.

They are called "noble" because they are very unreactive. This is because they have a full outer electron shell, which is the most stable configuration an atom can have.

Common uses:
• Helium: filling balloons, cooling MRI machines, deep-sea diving mixtures
• Neon: neon signs (produces red-orange glow)
• Argon: filling light bulbs, shielding gas for welding
• Krypton and Xenon: high-intensity lamps and car headlights
• Radon: forms naturally from uranium decay, but is a health hazard

Fun fact: Helium was discovered in the Sun's spectrum before it was found on Earth, making it the first element discovered in space!`,
    };
  }

  if (/what (are|is) halogen|explain halogen|group 17/.test(input)) {
    return {
      content: `Halogens are the elements in Group 17 of the periodic table: fluorine, chlorine, bromine, iodine, astatine, and tennessine.

The word "halogen" means "salt-former" because these elements readily react with metals to form salts.

Key properties:
• They all have 7 valence electrons and need just one more to be stable
• They are among the most reactive nonmetals
• Reactivity decreases going down the group (fluorine is the most reactive)
• They exist as pairs of atoms: F2, Cl2, Br2, I2

Common uses:
• Fluorine: toothpaste (prevents cavities), Teflon coatings
• Chlorine: water treatment, bleach, table salt
• Bromine: flame retardants, water purification
• Iodine: antiseptic, thyroid hormone production

Fluorine is the most electronegative element and so reactive that it can set fire to water, glass, and even sand!`,
    };
  }

  if (/what (are|is) (alkali metal|the )?alkali metal|group 1/.test(input)) {
    return {
      content: `Alkali metals are the elements in Group 1 of the periodic table: lithium, sodium, potassium, rubidium, cesium, and francium (hydrogen is also in Group 1 but is not an alkali metal).

They are the most reactive metals on the periodic table. Each has exactly one valence electron that it readily gives away to achieve stability.

Key properties:
• They are soft enough to cut with a knife
• They react violently with water, producing hydrogen gas
• Reactivity increases going down the group
• They must be stored under oil to prevent reactions with air
• They all form +1 ions

Common uses:
• Lithium: rechargeable batteries, medications for bipolar disorder
• Sodium: table salt, soap making, street lighting
• Potassium: fertilizer, essential nutrient for the human body
• Cesium: the most accurate atomic clocks ever made

Fun fact: Potassium reacts so violently with water that the hydrogen gas produced often catches fire!`,
    };
  }

  if (/what (are|is) (transition metal|the )?transition metal/.test(input)) {
    return {
      content: `Transition metals are the elements in Groups 3 through 12 of the periodic table. This includes familiar metals like iron, copper, gold, silver, and titanium.

Key properties:
• They can form multiple oxidation states (lose different numbers of electrons)
• They often form colorful compounds
• Many are excellent catalysts (speed up chemical reactions)
• They are good conductors of heat and electricity
• They can form alloys easily

Common uses:
• Iron: the backbone of modern civilization (steel, construction)
• Copper: electrical wiring and plumbing
• Gold and Silver: jewelry, electronics, and currency
• Titanium: aircraft, medical implants, and sports equipment
• Platinum and Palladium: catalytic converters in cars
• Zinc: galvanizing steel, batteries, and sunscreen

Fun fact: Transition metals are responsible for the colors in fireworks. Strontium produces red, barium produces green, and copper produces blue!`,
    };
  }

  if (/what is radioactiv|explain radioactiv|radioactivity/.test(input)) {
    return {
      content: `Radioactivity is the process by which unstable atomic nuclei release energy by emitting particles or radiation.

Some elements have nuclei that are not stable. To become more stable, they spontaneously break down, releasing energy in the form of radiation.

There are three main types of radiation:
• Alpha particles: made of 2 protons and 2 neutrons. Stopped by a sheet of paper.
• Beta particles: fast-moving electrons. Stopped by a thin sheet of aluminum.
• Gamma rays: high-energy light. Requires thick lead or concrete to stop.

Half-life is the time it takes for half of a radioactive sample to decay:
• Iodine-131: 8 days (used in medical treatment)
• Carbon-14: 5,730 years (used to date ancient artifacts)
• Uranium-238: 4.5 billion years (used to date the age of Earth)

Radioactive elements have important uses in medicine (cancer treatment, imaging), energy (nuclear power), and archaeology (dating ancient objects).`,
    };
  }

  if (/how (can i|do i|to) memorize|how (can i|do i|to) learn|study tip|remember periodic|tips for/.test(input)) {
    return {
      content: `Here are effective strategies for learning the periodic table:

1. Start with the first 20 elements. These are the most common and foundational. Learn their names, symbols, and atomic numbers.

2. Learn by groups rather than memorizing the whole table at once. Elements in the same column share similar properties, so learning one helps you understand the others.

3. Use mnemonics. For example, for the first 20 elements: "Happy Little Natives Keep Calling Naughty Monkeys About Zebras" for Hydrogen through Calcium.

4. Practice with flashcards. Put the symbol on one side and the name on the other. Quiz yourself regularly.

5. Connect elements to real life. Sodium is in table salt, iron is in your blood, carbon is in everything alive. Making these connections helps memory.

6. Understand the patterns. Learn the periodic trends (electronegativity, atomic radius) because understanding why elements behave the way they do makes memorization unnecessary.

7. Use our quiz feature to test yourself. Active recall is one of the most effective learning methods.

The key is consistent practice over time rather than cramming. Even 10 minutes a day makes a big difference!`,
    };
  }

  if (/fun fact|interesting fact|cool fact|did you know|random fact|tell me something/.test(input)) {
    const randomElement = elements[Math.floor(Math.random() * elements.length)];
    return {
      content: `Here is a fun fact about ${randomElement.name} (${randomElement.symbol}):\n\n${randomElement.funFact}\n\n${randomElement.description}`,
      relatedElement: randomElement,
    };
  }

  if (/what is (the )?most (abundant|common) element|rarest element|scarce element/.test(input)) {
    if (/most (abundant|common)/.test(input)) {
      return {
        content: `The most abundant elements depend on where you look:

In the entire universe:
• Hydrogen makes up about 75% of all normal matter
• Helium makes up about 24%
• All other elements make up just 1%

In Earth's crust:
• Oxygen is the most abundant at 46%
• Silicon is second at 28%
• Aluminum is third at 8%

In the human body:
• Oxygen is the most abundant at 65%
• Carbon is second at 19%
• Hydrogen is third at 10%
• Nitrogen is fourth at 3%

The reason hydrogen and helium dominate the universe is that they were created in the Big Bang. All heavier elements were forged inside stars through nuclear fusion. You are literally made of stardust!`,
      };
    }
    return {
      content: `The rarest naturally occurring elements are:

Astatine is the rarest. Scientists estimate that less than 30 grams exist in Earth's entire crust at any given time. It is so radioactive that any sample would vaporize itself from the heat of its own decay.

Francium is the second rarest, with only about 30 grams existing in Earth's crust at any time. It is so unstable that its most stable isotope has a half-life of just 22 minutes.

Promethium is also extremely rare, occurring only in trace amounts as a product of uranium decay.

Technetium does not occur naturally on Earth at all. It was the first element to be artificially produced in a laboratory, in 1937.`,
    };
  }

  if (/what is (the )?octet rule|octet rule/.test(input)) {
    return {
      content: `The octet rule is a fundamental principle in chemistry that states atoms tend to gain, lose, or share electrons in order to have 8 electrons in their outermost shell.

This happens because having 8 valence electrons (like the noble gases) is the most stable arrangement.

How atoms achieve an octet:
• Metals lose electrons. Sodium has 1 valence electron and loses it to have 8 in the next shell down.
• Nonmetals gain electrons. Chlorine has 7 valence electrons and gains 1 to reach 8.
• Atoms can share electrons. In water, oxygen shares electrons with hydrogen atoms.

Exceptions:
• Hydrogen and helium only need 2 electrons (they only have the first shell)
• Some elements can have more than 8 electrons (phosphorus, sulfur)
• Some elements are stable with fewer than 8 (boron, beryllium)

The octet rule is the driving force behind almost all chemical bonding.`,
    };
  }

  if (/what is (a )?mole|avogadro|explain mole/.test(input)) {
    return {
      content: `A mole is a unit used in chemistry to count atoms, molecules, or other particles. One mole equals 6.022 x 10^23 particles. This number is called Avogadro's number.

Why do we need it? Atoms are incredibly small. A single drop of water contains about 1.7 sextillion (1.7 x 10^21) water molecules. Using individual counts would be impractical, so chemists use moles.

The key insight: one mole of any element weighs exactly its atomic mass in grams.
• 1 mole of carbon weighs 12.011 grams
• 1 mole of iron weighs 55.845 grams
• 1 mole of gold weighs 196.97 grams

This makes chemical calculations much easier. If you need to react equal numbers of atoms of two elements, you just weigh out equal numbers of moles.

Avogadro's number is enormous. If you had a mole of pennies and spread them evenly over Earth's surface, the layer would be several miles thick!`,
    };
  }

  return null;
}

function handleGreeting(input: string): AIResponse | null {
  if (/^(hi|hello|hey|greetings|howdy|sup|yo|hi there|hello there|good morning|good afternoon|good evening)/.test(input)) {
    return {
      content: `Hello! I am ChemiBot, your chemistry learning assistant.

I can help you with:
• Learning about any element on the periodic table
• Understanding concepts like electronegativity, bonding, and atomic structure
• Comparing different elements
• Fun facts about chemistry
• Study tips for memorizing the periodic table

Try asking me something like "Tell me about carbon" or "What is electronegativity?" You can also click on any element in the periodic table and I will tell you about it!`,
    };
  }

  if (/^(help|what can you|what do you do|how do (i|you)|capabilities)/.test(input)) {
    return {
      content: `I can help you learn chemistry in several ways:

Element information: Ask about any element. Try "Tell me about gold" or click any element on the periodic table. I can tell you about properties, electron configuration, discovery, reactivity, and uses.

Chemistry concepts: Ask me to explain electronegativity, valence electrons, ionization energy, atomic radius, periodic trends, chemical bonding, isotopes, radioactivity, the octet rule, moles, and more.

Comparisons: Ask me to compare two elements. For example, "Compare iron and copper" or "Difference between sodium and potassium."

Fun facts: Ask for interesting chemistry facts and I will share something surprising.

Study tips: Ask me how to memorize the periodic table and I will share effective strategies.

You can also use the quiz feature to test your knowledge!`,
    };
  }

  return null;
}

function findMentionedElements(input: string): Element[] {
  const found: Element[] = [];

  // Sort elements by name length (longest first) to avoid partial matches
  const sortedElements = [...elements].sort((a, b) => b.name.length - a.name.length);

  // Check for full element names
  for (const el of sortedElements) {
    const nameRegex = new RegExp(`\\b${el.name.toLowerCase()}\\b`, 'i');
    if (nameRegex.test(input) && !found.includes(el)) {
      found.push(el);
    }
  }

  // Check for element symbols (only if no names found)
  if (found.length === 0) {
    for (const el of elements) {
      const symbolRegex = new RegExp(`\\b${el.symbol}\\b`, 'i');
      if (symbolRegex.test(input) && !found.includes(el)) {
        found.push(el);
      }
    }
  }

  return found;
}

function getCategoryLabel(cat: string): string {
  const labels: Record<string, string> = {
    'alkali-metal': 'Alkali Metal',
    'alkaline-earth-metal': 'Alkaline Earth Metal',
    'transition-metal': 'Transition Metal',
    'post-transition-metal': 'Post-Transition Metal',
    'metalloid': 'Metalloid',
    'nonmetal': 'Nonmetal',
    'halogen': 'Halogen',
    'noble-gas': 'Noble Gas',
    'lanthanide': 'Lanthanide',
    'actinide': 'Actinide',
    'unknown': 'Unknown Properties',
  };
  return labels[cat] || cat;
}

export { generateAIResponse };
