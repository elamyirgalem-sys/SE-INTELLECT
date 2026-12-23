import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'chemistry',
  name: 'Chemistry',
  icon: 'FlaskConical',
  color: '#2F6F6A',
  tagline: 'Atoms, reactions and materials',
  description:
    'Connect particles to observations, master quantitative chemistry and explain reactions with precision.',
  topics: [
    topic({
      slug: 'atomic-structure-and-bonding',
      title: 'Atomic Structure & Bonding',
      summary: 'Describe atomic structure, electron arrangement and the bonding and properties of ionic, covalent and metallic substances.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Atoms consist of a central nucleus containing protons and neutrons, surrounded by electrons in shells. The proton number defines the element, while the nucleon number tells you the total number of protons and neutrons.',
          'Atoms bond to achieve stable electron arrangements. Ionic bonding involves electron transfer between metals and non-metals; covalent bonding involves shared electron pairs between non-metals; metallic bonding involves a lattice of positive ions in a sea of delocalised electrons.',
        ],
        keyPoints: [
          'Isotopes have the same number of protons but different numbers of neutrons.',
          'Ionic compounds have high melting points, conduct electricity when molten or aqueous, and dissolve in water.',
          'Simple molecular substances have weak intermolecular forces, so they have low melting points and do not conduct electricity.',
          'Giant covalent structures such as diamond and graphite have very high melting points; graphite conducts because of delocalised electrons between layers.',
        ],
        definitions: [
          { term: 'Isotopes', meaning: 'Atoms of the same element with the same number of protons but different numbers of neutrons.' },
          { term: 'Ionic bond', meaning: 'The electrostatic attraction between oppositely charged ions formed by electron transfer.' },
          { term: 'Covalent bond', meaning: 'A shared pair of electrons between two non-metal atoms.' },
        ],
        formulas: [
          { name: 'Relative atomic mass from isotopes', latex: 'A_r = \\frac{\\sum(\\text{isotopic mass} \\times \\text{percentage abundance})}{100}', note: 'Use fractions instead of percentages if abundances are given as decimals.' },
          { name: 'Ion charges from groups', latex: '\\text{Group 1: } +1, \\quad \\text{Group 2: } +2, \\quad \\text{Group 6: } -2, \\quad \\text{Group 7: } -1', note: 'Balance charges so the formula is electrically neutral.' },
        ],
        workedExamples: [
          {
            title: 'Calculating relative atomic mass',
            problem: 'Chlorine consists of 75% chlorine-35 and 25% chlorine-37. Calculate its relative atomic mass.',
            steps: [
              '$A_r = \\frac{(35 \\times 75) + (37 \\times 25)}{100}$.',
              '$A_r = \\frac{2625 + 925}{100} = \\frac{3550}{100} = 35.5$.',
            ],
            answer: '$35.5$',
          },
          {
            title: 'Explaining electrical conductivity',
            problem: 'Explain why magnesium conducts electricity in the solid state but sodium chloride does not.',
            steps: [
              'Magnesium has metallic bonding: positive ions are surrounded by a sea of delocalised electrons.',
              'These delocalised electrons are free to move through the lattice and carry charge.',
              'Sodium chloride is an ionic lattice; its ions are fixed in position in the solid state.',
              'When molten or dissolved, the ions become mobile and sodium chloride then conducts.',
            ],
            answer: 'Delocalised electrons are mobile in magnesium; ions are not mobile in solid sodium chloride.',
          },
        ],
        commonMistakes: [
          'Saying “covalent bonds are weak” when describing simple molecular substances — the covalent bonds are strong; the weak forces are between molecules.',
          'Writing ions without charges or balancing charges incorrectly, e.g. MgCl instead of MgCl₂.',
          'Confusing mass number with relative atomic mass.',
        ],
        examTips: [
          'Link properties to structure every time: say what particles are present and whether they are free to move.',
          'Learn the first 20 elements’ electronic configurations; dot-and-cross diagrams frequently appear.',
        ],
      },
      questions: [
        mcq('easy', 'Which statement about isotopes is correct?', ['They have different numbers of protons', 'They have different numbers of neutrons', 'They have different chemical symbols', 'They always have the same mass number'], 1, 'Isotopes of an element have the same proton number but different numbers of neutrons, giving different mass numbers.'),
        short('medium', 'Explain why diamond has a very high melting point.', 'Diamond is a giant covalent structure in which each carbon atom is bonded to four others by strong covalent bonds. A large amount of energy is needed to break these many strong covalent bonds.', [
          ['Giant covalent structure', ['giant', 'covalent', 'lattice']],
          ['Each carbon bonded to four others', ['four', '4']],
          ['Many strong covalent bonds must be broken', ['strong covalent bonds', 'energy', 'break']],
        ]),
      ],
    }),
    topic({
      slug: 'stoichiometry-and-the-mole',
      title: 'Stoichiometry & the Mole',
      summary: 'Use the mole concept, balanced equations and concentration calculations to solve quantitative chemistry problems.',
      estMinutes: 45,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The mole is the amount of substance that contains the same number of particles as there are atoms in 12 g of carbon-12. This number is Avogadro’s constant, $6.02 \\times 10^{23}$.',
          'Stoichiometry uses balanced equations to relate amounts of reactants and products. The key is always to convert the quantity you are given into moles, use the mole ratio, then convert to the quantity required.',
        ],
        keyPoints: [
          'Amount in moles = mass ÷ molar mass.',
          'The coefficients in a balanced equation give the mole ratio.',
          'At room temperature and pressure, one mole of any gas occupies about 24 dm³.',
          'Concentration in mol/dm³ = moles ÷ volume in dm³; convert cm³ to dm³ by dividing by 1000.',
        ],
        definitions: [
          { term: 'Mole', meaning: 'The amount of substance containing $6.02 \\times 10^{23}$ particles.' },
          { term: 'Molar mass', meaning: 'The mass of one mole of a substance in grams, numerically equal to its relative formula mass.' },
          { term: 'Limiting reactant', meaning: 'The reactant that is completely used up first and therefore determines the maximum amount of product formed.' },
        ],
        formulas: [
          { name: 'Mole calculations', latex: 'n = \\frac{m}{M}, \\qquad n = cV, \\qquad n = \\frac{V}{24}', note: '$m$ in g, $M$ in g/mol, $c$ in mol/dm³, $V$ in dm³; gas volume at r.t.p.' },
          { name: 'Percentage yield', latex: '\\%\\text{ yield} = \\frac{\\text{actual yield}}{\\text{theoretical yield}} \\times 100\\%', note: 'Actual yield is what is obtained; theoretical yield comes from the equation.' },
          { name: 'Concentration', latex: 'c = \\frac{n}{V} \\quad (\\text{mol/dm}^3)', note: 'Mass concentration (g/dm³) $=$ concentration (mol/dm³) $\\times$ molar mass.' },
        ],
        workedExamples: [
          {
            title: 'Reacting mass calculation',
            problem: 'Calculate the mass of carbon dioxide produced when 10.0 g of calcium carbonate is completely decomposed. (CaCO₃ → CaO + CO₂; Mᵣ: CaCO₃ = 100, CO₂ = 44)',
            steps: [
              'Moles of CaCO₃ $= \\frac{10.0}{100} = 0.100\\text{ mol}$.',
              'The equation shows 1 mol CaCO₃ produces 1 mol CO₂, so 0.100 mol CO₂ is produced.',
              'Mass of CO₂ $= 0.100 \\times 44 = 4.40\\text{ g}$.',
            ],
            answer: R`$4.40\text{ g}$`,
          },
          {
            title: 'Concentration calculation',
            problem: 'What mass of sodium hydroxide is needed to make 250 cm³ of a 0.200 mol/dm³ solution? (Mᵣ NaOH = 40)',
            steps: [
              'Volume $= 250\\text{ cm}^3 = 0.250\\text{ dm}^3$.',
              'Moles $= cV = 0.200 \\times 0.250 = 0.0500\\text{ mol}$.',
              'Mass $= nM = 0.0500 \\times 40 = 2.00\\text{ g}$.',
            ],
            answer: R`$2.00\text{ g}$`,
          },
        ],
        commonMistakes: [
          'Forgetting to balance the equation before using the mole ratio.',
          'Using volume in cm³ directly in $n = cV$ instead of converting to dm³.',
          'Using the relative atomic mass of an element rather than the relative formula mass of the compound.',
        ],
        examTips: [
          'Write “moles =” as the first line of every calculation; it makes the method clear and earns method marks.',
          'For limiting reactant questions, calculate the moles of product each reactant could form and choose the smaller value.',
        ],
      },
      questions: [
        mcq('easy', 'How many moles are present in 8.0 g of oxygen gas, O₂? (Aᵣ O = 16)', ['0.25 mol', '0.50 mol', '1.0 mol', '2.0 mol'], 0, 'Molar mass of O₂ = 32 g/mol, so moles = 8.0 ÷ 32 = 0.25 mol.'),
        structured('medium', 'Zinc reacts with hydrochloric acid: Zn + 2HCl → ZnCl₂ + H₂. Calculate the volume of hydrogen gas produced at room temperature and pressure when 6.5 g of zinc reacts completely. (Aᵣ Zn = 65; 1 mol gas = 24 dm³)', 'Moles of Zn = 6.5 ÷ 65 = 0.10 mol. The equation shows 1 mol Zn gives 1 mol H₂, so 0.10 mol H₂ is produced. Volume = 0.10 × 24 = 2.4 dm³.', [
          ['Calculates moles of zinc = 0.10', ['0.10', '0.1']],
          ['Uses 1:1 mole ratio for hydrogen', ['1:1', '0.10 mol', '0.1 mol', 'same']],
          ['Calculates volume 2.4 dm³', ['2.4']],
        ]),
      ],
    }),
    topic({
      slug: 'acids-bases-and-salts',
      title: 'Acids, Bases & Salts',
      summary: 'Explain acid and base behaviour, pH, neutralisation and the preparation of soluble and insoluble salts.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'An acid is a proton donor and a base is a proton acceptor. In aqueous solution, acids produce hydrogen ions, $H^+$, which are responsible for their characteristic reactions with metals, bases and carbonates.',
          'A salt is formed when the hydrogen of an acid is replaced by a metal or ammonium ion. The method used to prepare a salt depends on whether the salt is soluble in water.',
        ],
        keyPoints: [
          'pH below 7 is acidic, pH 7 is neutral, and pH above 7 is alkaline.',
          'Acid + base → salt + water; acid + carbonate → salt + water + carbon dioxide.',
          'Soluble salts are prepared by titration or by reacting an excess of insoluble base with acid, then filtering and crystallising.',
          'Insoluble salts are prepared by precipitation, mixing two solutions containing the required ions.',
        ],
        definitions: [
          { term: 'Acid', meaning: 'A proton donor; in water it releases hydrogen ions, $H^+$.' },
          { term: 'Base', meaning: 'A proton acceptor; an alkali is a base that dissolves in water to release hydroxide ions, $OH^-$.' },
          { term: 'Neutralisation', meaning: R`The reaction of an acid with a base to form a salt and water: $H^+ + OH^- \rightarrow H_2O$.` },
        ],
        formulas: [
          { name: 'Neutralisation', latex: '\\text{acid} + \\text{base} \\rightarrow \\text{salt} + \\text{water}', note: 'Ionic equation: $H^+ + OH^- \\rightarrow H_2O$.' },
          { name: 'Acid + carbonate', latex: '\\text{acid} + \\text{carbonate} \\rightarrow \\text{salt} + \\text{water} + \\text{CO}_2', note: 'Carbon dioxide turns limewater milky.' },
          { name: 'Titration relation', latex: '\\frac{c_a V_a}{c_b V_b} = \\frac{n_a}{n_b}', note: '$n_a$ and $n_b$ are the coefficients of the acid and base in the balanced equation.' },
        ],
        workedExamples: [
          {
            title: 'Preparing copper(II) sulfate crystals',
            problem: 'Describe how a pure, dry sample of copper(II) sulfate crystals can be prepared from copper(II) oxide and dilute sulfuric acid.',
            steps: [
              'Warm dilute sulfuric acid and add copper(II) oxide in small amounts until it is in excess.',
              'Filter off the excess black copper(II) oxide to obtain a blue solution of copper(II) sulfate.',
              'Heat the filtrate to concentrate the solution, then leave it to cool so crystals form.',
              'Filter off the crystals, rinse with a little cold distilled water and dry between filter papers.',
            ],
            answer: 'React excess CuO with warm H₂SO₄, filter, crystallise, then dry the crystals.',
          },
        ],
        commonMistakes: [
          'Writing “sodium chloride is an acid” because it contains chloride ions; salts are neutral unless they hydrolyse.',
          'Adding excess acid instead of excess base when preparing a soluble salt from an insoluble base.',
          'Forgetting the state symbols or charges in the ionic equation for neutralisation.',
        ],
        examTips: [
          'Learn the solubility rules: all sodium, potassium and ammonium salts are soluble; most chlorides are soluble except silver and lead; most sulfates are soluble except barium, calcium and lead; most carbonates are insoluble except sodium, potassium and ammonium.',
          'For titration calculations, always write the balanced equation to get the mole ratio before using $cV$.',
        ],
      },
      questions: [
        mcq('easy', 'Which reaction produces bubbles of carbon dioxide?', ['Acid + metal oxide', 'Acid + carbonate', 'Acid + alkali', 'Acid + reactive metal'], 1, 'Acid + carbonate → salt + water + carbon dioxide. Acid + metal produces hydrogen, not carbon dioxide.'),
        short('medium', 'Describe how you would prepare pure, dry crystals of zinc sulfate from zinc oxide and dilute sulfuric acid.', 'Add zinc oxide to warm dilute sulfuric acid until it is in excess, filter off the excess solid, heat the filtrate to concentrate it, leave to cool and crystallise, then filter, rinse and dry the crystals.', [
          ['Add excess zinc oxide to warm acid', ['excess', 'zinc oxide', 'warm']],
          ['Filter off excess solid', ['filter']],
          ['Concentrate and cool to crystallise', ['concentrate', 'crystallise', 'cool', 'evaporate']],
          ['Filter, rinse and dry crystals', ['dry', 'filter papers', 'rinse']],
        ]),
      ],
    }),
    topic({
      slug: 'energetics-rates-and-equilibrium',
      title: 'Energetics, Rates & Equilibrium',
      summary: 'Explain energy changes, collision theory and reversible reactions, and apply Le Chatelier’s principle.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Chemical reactions are accompanied by energy changes. Exothermic reactions release heat to the surroundings, while endothermic reactions absorb heat. Bond breaking absorbs energy and bond forming releases energy.',
          'Reaction rate depends on collision frequency and collision energy. Increasing temperature, concentration, pressure or surface area, or adding a catalyst, increases the rate. Reversible reactions can reach dynamic equilibrium, which responds to changes in conditions.',
        ],
        keyPoints: [
          'Exothermic: temperature rises, ΔH is negative; endothermic: temperature falls, ΔH is positive.',
          'A catalyst provides an alternative pathway with lower activation energy and is not used up.',
          'At dynamic equilibrium, forward and reverse reaction rates are equal and concentrations remain constant.',
          'Le Chatelier’s principle: the equilibrium shifts to oppose any change in conditions.',
        ],
        definitions: [
          { term: 'Exothermic reaction', meaning: 'A reaction that releases heat energy to the surroundings, causing a temperature rise.' },
          { term: 'Activation energy', meaning: 'The minimum energy colliding particles must have for a reaction to occur.' },
          { term: 'Dynamic equilibrium', meaning: 'A state in a closed reversible system where forward and reverse reactions occur at equal rates and concentrations stay constant.' },
        ],
        formulas: [
          { name: 'Enthalpy change from bond energies', latex: '\\Delta H = \\sum \\text{bonds broken} - \\sum \\text{bonds formed}', note: 'Negative ΔH means exothermic.' },
          { name: 'Rate of reaction', latex: '\\text{Rate} = \\frac{\\text{change in amount of reactant or product}}{\\text{time}}', note: 'Measured by gas volume, mass loss or colour change.' },
        ],
        workedExamples: [
          {
            title: 'Applying Le Chatelier’s principle to the Haber process',
            problem: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ΔH = −92 kJ/mol. Explain how increasing pressure and increasing temperature affect the yield of ammonia.',
            steps: [
              'Increasing pressure shifts the equilibrium to the side with fewer gas molecules.',
              'There are 4 mol of gas on the left and 2 mol on the right, so the equilibrium shifts right and the yield of ammonia increases.',
              'The forward reaction is exothermic, so increasing temperature shifts the equilibrium in the endothermic (reverse) direction.',
              'This decreases the yield of ammonia, although the rate of reaction increases.',
            ],
            answer: 'Higher pressure increases yield; higher temperature decreases yield.',
          },
        ],
        commonMistakes: [
          'Saying a catalyst increases yield in a reversible reaction; it only helps equilibrium be reached faster.',
          'Confusing “equilibrium shifts right” with “rate increases”; these are separate ideas.',
          'Forgetting that bond breaking is endothermic and bond forming is exothermic.',
        ],
        examTips: [
          'When explaining rate changes, always mention collision frequency and/or the proportion of successful collisions with energy greater than the activation energy.',
          'For equilibrium questions, state the direction of the shift and then the effect on yield or colour.',
        ],
      },
      questions: [
        mcq('easy', 'Which change increases the rate of a reaction between marble chips and hydrochloric acid without changing the yield?', ['Using larger marble chips', 'Adding a catalyst', 'Diluting the acid', 'Lowering the temperature'], 1, 'A catalyst lowers the activation energy and speeds up the reaction without being used up or changing the final yield.'),
        short('medium', 'Explain why increasing the temperature increases the rate of a chemical reaction.', 'Particles move faster, so they collide more frequently. A greater proportion of collisions also have energy equal to or greater than the activation energy, so more collisions are successful.', [
          ['Particles move faster and collide more frequently', ['more frequent', 'faster', 'collide more']],
          ['Greater proportion of collisions exceed activation energy', ['activation energy', 'proportion', 'successful']],
        ]),
      ],
    }),
    topic({
      slug: 'organic-chemistry',
      title: 'Organic Chemistry',
      summary: 'Name and draw alkanes, alkenes, alcohols and carboxylic acids, and describe addition, combustion and polymerisation.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Organic chemistry is the study of carbon compounds. Crude oil is separated into useful fractions by fractional distillation, and larger alkanes can be cracked into smaller, more useful alkanes and alkenes.',
          'Alkanes are saturated hydrocarbons with single bonds; alkenes contain a C=C double bond and are unsaturated. Alcohols and carboxylic acids are important functional-group families with characteristic reactions.',
        ],
        keyPoints: [
          'General formulas: alkanes CₙH₂ₙ₊₂, alkenes CₙH₂ₙ, alcohols CₙH₂ₙ₊₁OH, carboxylic acids CₙH₂ₙ₊₁COOH.',
          'Alkenes decolourise aqueous bromine — a test for unsaturation.',
          'Addition polymerisation joins many alkene monomers into a long-chain polymer with no other product.',
          'Complete combustion produces carbon dioxide and water; incomplete combustion produces carbon monoxide and soot.',
        ],
        definitions: [
          { term: 'Hydrocarbon', meaning: 'A compound containing only hydrogen and carbon atoms.' },
          { term: 'Saturated compound', meaning: 'A compound containing only single carbon–carbon bonds, such as an alkane.' },
          { term: 'Addition polymerisation', meaning: 'The joining of many unsaturated monomer molecules into a long-chain polymer without the loss of any atoms.' },
        ],
        formulas: [
          { name: 'Complete combustion of an alkane', latex: '\\text{C}_n\\text{H}_{2n+2} + \\frac{3n+1}{2}\\text{O}_2 \\rightarrow n\\text{CO}_2 + (n+1)\\text{H}_2\\text{O}', note: 'For example, CH₄ + 2O₂ → CO₂ + 2H₂O.' },
          { name: 'Ethene polymerisation', latex: 'n\\,\\text{C}_2\\text{H}_4 \\rightarrow (-\\text{CH}_2\\text{CH}_2-)_n', note: 'The C=C double bond opens to form the polymer chain.' },
        ],
        workedExamples: [
          {
            title: 'Distinguishing an alkane from an alkene',
            problem: 'Describe a chemical test to distinguish between hexane and hexene, including the expected observations.',
            steps: [
              'Add aqueous bromine to each substance and shake.',
              'Hexene is unsaturated and reacts by addition, so the orange-brown bromine water is decolourised.',
              'Hexane is saturated and does not react under these conditions, so the bromine water stays orange-brown.',
            ],
            answer: 'Bromine water is decolourised by hexene but remains orange-brown with hexane.',
          },
        ],
        commonMistakes: [
          'Drawing alkenes with a double bond in the wrong place or with five bonds on a carbon.',
          'Saying polymerisation produces water; addition polymerisation has only one product, the polymer.',
          'Confusing methane (CH₄) with methanol (CH₃OH) or ethane (C₂H₆) with ethene (C₂H₄).',
        ],
        examTips: [
          'Count bonds carefully in displayed formulas: every carbon forms four bonds and every hydrogen forms one.',
          'For “describe a test” questions, include the reagent, the condition and the result for both substances.',
        ],
      },
      questions: [
        mcq('easy', 'Which homologous series has the general formula CₙH₂ₙ?', ['Alkanes', 'Alkenes', 'Alcohols', 'Carboxylic acids'], 1, 'Alkenes contain one C=C double bond and have the general formula CₙH₂ₙ.'),
        short('medium', 'Describe how ethene is converted into poly(ethene) and state one use of poly(ethene).', 'Ethene undergoes addition polymerisation under high pressure and with a catalyst. The C=C double bonds open and ethene monomers join into a long-chain polymer, poly(ethene). It is used for plastic bags, bottles and packaging.', [
          ['Addition polymerisation named', ['addition polymerisation', 'addition polymerization']],
          ['Double bonds open and monomers join', ['double bond', 'monomers', 'join']],
          ['Valid use such as bags, bottles or packaging', ['bags', 'bottles', 'packaging', 'plastic']],
        ]),
      ],
    }),
    topic({
      slug: 'metals-electrochemistry-and-extraction',
      title: 'Metals, Electrochemistry & Extraction',
      summary: 'Use the reactivity series to explain extraction and corrosion, and describe electrolysis and redox in cells.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The reactivity series ranks metals by how readily they form positive ions. Metals above carbon in the series must be extracted by electrolysis of their molten compounds; less reactive metals can be reduced by carbon or found native.',
          'Electrolysis uses a direct current to decompose an ionic compound. At the cathode, positive ions gain electrons (reduction); at the anode, negative ions lose electrons (oxidation).',
        ],
        keyPoints: [
          'Reactivity increases up the series: potassium, sodium, calcium, magnesium, aluminium, zinc, iron, copper, silver, gold.',
          'More reactive metals displace less reactive metals from solutions of their salts.',
          'In electrolysis, oxidation occurs at the anode and reduction at the cathode.',
          'Rusting requires both oxygen and water; galvanising protects iron by a barrier and sacrificial protection.',
        ],
        definitions: [
          { term: 'Electrolysis', meaning: 'The decomposition of an ionic compound using electricity.' },
          { term: 'Oxidation', meaning: 'Loss of electrons, or gain of oxygen, or loss of hydrogen.' },
          { term: 'Reduction', meaning: 'Gain of electrons, or loss of oxygen, or gain of hydrogen.' },
        ],
        formulas: [
          { name: 'Electrode half-equations', latex: '\\text{Cathode: } \\text{Cu}^{2+} + 2e^- \\rightarrow \\text{Cu}', note: 'Anode (inert): $2\\text{Cl}^- \\rightarrow \\text{Cl}_2 + 2e^-$.' },
          { name: 'Rusting word equation', latex: '\\text{iron} + \\text{oxygen} + \\text{water} \\rightarrow \\text{hydrated iron(III) oxide}', note: 'Both oxygen and water are essential.' },
        ],
        workedExamples: [
          {
            title: 'Electrolysis of molten lead(II) bromide',
            problem: 'Write the half-equations for the electrolysis of molten lead(II) bromide and state the observations at each electrode.',
            steps: [
              'Molten PbBr₂ contains Pb²⁺ and Br⁻ ions.',
              'At the cathode (negative electrode), Pb²⁺ ions gain electrons: $\\text{Pb}^{2+} + 2e^- \\rightarrow \\text{Pb}$. A grey/silvery metal bead of lead forms.',
              'At the anode (positive electrode), Br⁻ ions lose electrons: $2\\text{Br}^- \\rightarrow \\text{Br}_2 + 2e^-$. Brown bromine vapour is produced.',
            ],
            answer: 'Cathode: Pb²⁺ + 2e⁻ → Pb (silver bead); anode: 2Br⁻ → Br₂ + 2e⁻ (brown vapour).',
          },
        ],
        commonMistakes: [
          'Confusing the cathode and anode: “cathode” and “reduction” both begin with consonants; remember reduction occurs at the cathode.',
          'Writing Br₂ as an ion or forgetting electrons in half-equations.',
          'Saying rusting needs only oxygen; water is also required.',
        ],
        examTips: [
          'Balance half-equations for both atoms and charge.',
          'For extraction, link the method to position in the reactivity series: electrolysis for metals above carbon, carbon reduction for metals below carbon.',
        ],
      },
      questions: [
        mcq('easy', 'In electrolysis, reduction always occurs at which electrode?', ['Anode', 'Cathode', 'Both electrodes', 'Neither electrode'], 1, 'Reduction is gain of electrons, and positive ions gain electrons at the negative cathode.'),
        structured('medium', 'Explain why aluminium is extracted by electrolysis of molten aluminium oxide rather than by reduction with carbon.', 'Aluminium is above carbon in the reactivity series, so it is more reactive than carbon and cannot be reduced by carbon. It must be extracted by electrolysis of molten aluminium oxide, which requires a large amount of electrical energy.', [
          ['Aluminium is above carbon in reactivity series', ['above carbon', 'more reactive', 'reactivity series']],
          ['Carbon cannot reduce aluminium oxide', ['cannot be reduced', 'carbon cannot', 'not reduced']],
          ['Electrolysis of molten aluminium oxide is required', ['electrolysis', 'molten']],
        ]),
      ],
    }),
  ],
};
