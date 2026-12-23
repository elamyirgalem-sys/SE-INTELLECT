import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'biology',
  name: 'Biology',
  nameShort: 'Biology',
  icon: 'Dna',
  color: '#3F7D5A',
  tagline: 'Cells, systems, genetics and ecosystems',
  description:
    'From cell ultrastructure to ecosystems, master the biological ideas and practical skills that examiners reward.',
  topics: [
    topic({
      slug: 'cell-structure-and-organisation',
      title: 'Cell Structure & Organisation',
      summary: 'Compare plant, animal and bacterial cells, explain specialised cells and use the magnification formula accurately.',
      estMinutes: 35,
      diagram: 'cell',
      content: {
        overview: [
          'All living organisms are made of cells. Eukaryotic cells contain a nucleus and membrane-bound organelles, while prokaryotic cells such as bacteria have no nucleus and no membrane-bound organelles.',
          'Examiners often ask you to relate structure to function: root hair cells have a large surface area, neurones are long and insulated, and palisade cells are packed with chloroplasts for photosynthesis.',
        ],
        keyPoints: [
          'Plant cells have a cellulose cell wall, a large permanent vacuole and chloroplasts; animal cells do not.',
          'Bacteria have circular DNA, plasmids, a cell wall and sometimes a capsule, but no nucleus.',
          'Magnification = image size ÷ actual size; convert units so both measurements match.',
          'Organelles work together: ribosomes make proteins, the rough endoplasmic reticulum transports them, and the Golgi apparatus modifies and packages them.',
        ],
        definitions: [
          { term: 'Eukaryotic cell', meaning: 'A cell with a true nucleus and membrane-bound organelles, such as plant, animal and fungal cells.' },
          { term: 'Prokaryotic cell', meaning: 'A cell without a nucleus or membrane-bound organelles, such as a bacterium.' },
          { term: 'Differentiation', meaning: 'The process by which a cell becomes specialised for a particular function.' },
        ],
        formulas: [
          { name: 'Magnification', latex: '\\text{Magnification} = \\frac{\\text{image size}}{\\text{actual size}}', note: 'Convert both sizes to the same unit, usually micrometres ($\\mu m$).' },
          { name: 'Actual size', latex: '\\text{Actual size} = \\frac{\\text{image size}}{\\text{magnification}}', note: '$1\\text{ mm} = 1000\\ \\mu m$.' },
          { name: 'Surface area to volume ratio', latex: '\\text{SA:V} = \\frac{\\text{surface area}}{\\text{volume}}', note: 'Smaller cells have a larger SA:V ratio, speeding up diffusion.' },
        ],
        workedExamples: [
          {
            title: 'Calculating actual cell size',
            problem: R`A cell in a micrograph measures $45\text{ mm}$ across. The magnification is $\times 1500$. Calculate the actual diameter of the cell in micrometres.`,
            steps: [
              'Use actual size $=$ image size $\\div$ magnification.',
              'Actual size $= 45\\text{ mm} \\div 1500 = 0.03\\text{ mm}$.',
              'Convert to micrometres: $0.03 \\times 1000 = 30\\ \\mu m$.',
            ],
            answer: R`$30\ \mu m$`,
          },
        ],
        commonMistakes: [
          'Mixing millimetres and micrometres in magnification calculations.',
          'Saying bacteria “have no genetic material” — they have circular DNA and plasmids, just no nucleus.',
          'Listing chloroplasts in root cells; root cells do not photosynthesise and have no chloroplasts.',
        ],
        examTips: [
          'When asked to compare two cell types, use “whereas” or “however” and pair each feature with its function.',
          'Learn two or three specialised cells in detail, including how each is adapted for its job.',
        ],
      },
      questions: [
        mcq('easy', 'Which structure is present in a plant cell but absent from an animal cell?', ['Centriole', 'Cellulose cell wall', 'Ribosome', 'Mitochondrion'], 1, 'Plant cells have a cellulose cell wall; both plant and animal cells contain ribosomes and mitochondria.'),
        short('medium', 'State two ways in which a root hair cell is adapted for absorbing water and mineral ions.', 'It has a long, thin extension that gives a large surface area, and it has many mitochondria to release energy for active transport.', [
          ['Large surface area from the hair-like extension', ['surface area', 'long', 'extension', 'hair']],
          ['Many mitochondria for active transport energy', ['mitochondria', 'active transport', 'energy']],
        ]),
      ],
    }),
    topic({
      slug: 'biological-molecules-and-enzymes',
      title: 'Biological Molecules & Enzymes',
      summary: 'Describe carbohydrates, proteins and lipids, and explain how enzymes work and how their activity is affected.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Living organisms are built from large biological molecules: carbohydrates for energy and structure, proteins for growth, enzymes and defence, and lipids for energy storage, insulation and membranes.',
          'Enzymes are biological catalysts made of protein. They lower the activation energy of reactions and are specific because of the shape of their active site.',
        ],
        keyPoints: [
          'Simple sugars (monosaccharides) join to form disaccharides and polysaccharides through condensation reactions, releasing water.',
          'Proteins are made of amino acids joined by peptide bonds; their shape determines their function.',
          'Enzyme activity increases with temperature up to the optimum, then falls sharply as the enzyme denatures.',
          'The active site is specific to its substrate; the substrate binds to form an enzyme–substrate complex.',
        ],
        definitions: [
          { term: 'Enzyme', meaning: 'A biological catalyst, usually a protein, that speeds up a reaction without being used up.' },
          { term: 'Denaturation', meaning: 'A permanent change in the shape of an enzyme’s active site, so the substrate can no longer bind.' },
          { term: 'Condensation reaction', meaning: 'A reaction in which two molecules join together with the release of a water molecule.' },
        ],
        formulas: [
          { name: 'General enzyme reaction', latex: '\\text{Enzyme} + \\text{Substrate} \\rightleftharpoons \\text{Enzyme–Substrate Complex} \\rightarrow \\text{Enzyme} + \\text{Product}', note: 'The enzyme is unchanged and can be reused.' },
          { name: 'Rate of reaction', latex: '\\text{Rate} = \\frac{\\text{amount of product formed}}{\\text{time taken}}', note: 'Or the amount of substrate used per unit time.' },
        ],
        workedExamples: [
          {
            title: 'Explaining the effect of pH on enzyme activity',
            problem: 'Amylase has an optimum pH of about 7. Explain why its activity falls at pH 3.',
            steps: [
              'pH affects the charges on the amino acids in the enzyme’s active site.',
              'At pH 3, the acidic conditions change the hydrogen and ionic bonds holding the enzyme’s tertiary structure.',
              'The active site changes shape, so starch no longer fits and fewer enzyme–substrate complexes form.',
              'The enzyme is denatured and activity falls close to zero.',
            ],
            answer: 'Extreme pH changes the shape of the active site, preventing the substrate from binding.',
          },
        ],
        commonMistakes: [
          'Saying enzymes “are killed” by high temperature; enzymes are molecules, so they are denatured, not killed.',
          'Confusing the lock-and-key idea with the active site being a substrate-shaped hole that never changes.',
          'Forgetting that a denatured enzyme is permanently changed and cannot recover if cooled.',
        ],
        examTips: [
          'When explaining temperature or pH effects, always refer to the active site and enzyme–substrate complexes.',
          'For food tests, learn the reagent, the conditions and the positive result for starch, reducing sugars, proteins and lipids.',
        ],
      },
      questions: [
        mcq('easy', 'Which reagent is used to test for starch, and what is a positive result?', ['Benedict’s solution; brick-red precipitate', 'Iodine solution; blue-black colour', 'Biuret solution; purple colour', 'Ethanol; cloudy emulsion'], 1, 'Iodine solution turns blue-black in the presence of starch. Benedict’s tests for reducing sugars and Biuret for proteins.'),
        short('medium', 'Explain why an enzyme is described as specific.', 'The active site has a shape that is complementary to the substrate, so only that substrate can bind and form an enzyme–substrate complex.', [
          ['Active site has a complementary shape to the substrate', ['active site', 'complementary', 'shape']],
          ['Only the matching substrate can bind', ['only', 'specific', 'substrate', 'fit']],
        ]),
      ],
    }),
    topic({
      slug: 'transport-in-plants-and-animals',
      title: 'Transport in Plants & Animals',
      summary: 'Explain transpiration, translocation, the human circulatory system and how exchange surfaces are adapted.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Large organisms need transport systems because diffusion is too slow over long distances. In plants, xylem carries water and mineral ions upwards while phloem translocates sucrose and amino acids.',
          'In humans, the double circulatory system delivers oxygen and nutrients to tissues and removes carbon dioxide. Exchange surfaces such as alveoli and villi are thin, moist and well supplied with blood.',
        ],
        keyPoints: [
          'Transpiration is the loss of water vapour from leaves, mainly through stomata; it pulls water up the xylem.',
          'Translocation moves assimilates from sources (leaves) to sinks (roots, growing shoots) in the phloem.',
          'Arteries carry blood away from the heart under high pressure; veins return blood at low pressure and contain valves.',
          'Ventilation and a large surface area maintain steep concentration gradients for gas exchange.',
        ],
        definitions: [
          { term: 'Transpiration', meaning: 'The evaporation of water from plant surfaces, mainly through stomata, and its diffusion out of the leaf.' },
          { term: 'Translocation', meaning: 'The movement of sucrose and amino acids in the phloem from sources to sinks.' },
          { term: 'Double circulation', meaning: 'Blood passes through the heart twice for each complete circuit of the body: pulmonary and systemic circulation.' },
        ],
        formulas: [
          { name: 'Transpiration rate', latex: '\\text{Rate} \\propto \\frac{\\text{water lost}}{\\text{time}}', note: 'Measured with a potometer.' },
          { name: 'Cardiac output', latex: '\\text{Cardiac output} = \\text{stroke volume} \\times \\text{heart rate}', note: 'Stroke volume is the blood pumped per beat.' },
        ],
        workedExamples: [
          {
            title: 'Calculating cardiac output',
            problem: 'A student has a heart rate of 72 beats per minute and a stroke volume of 70 cm³. Calculate the cardiac output in dm³ per minute.',
            steps: [
              'Cardiac output $= 72 \\times 70 = 5040\\text{ cm}^3$ per minute.',
              'Convert to dm³: $5040 \\div 1000 = 5.04\\text{ dm}^3$ per minute.',
            ],
            answer: R`$5.04\text{ dm}^3\text{ min}^{-1}$`,
          },
        ],
        commonMistakes: [
          'Saying xylem carries “food” — xylem carries water and mineral ions; phloem carries assimilates.',
          'Confusing the pulmonary artery (carries deoxygenated blood) with the pulmonary vein (carries oxygenated blood).',
          'Explaining transpiration as “water being sucked up by the roots” without mentioning the concentration gradient and evaporation from leaves.',
        ],
        examTips: [
          'Link every adaptation of an exchange surface to Fick’s principle: large surface area, thin barrier, steep concentration gradient and good blood supply.',
          'When describing the effect of wind or humidity on transpiration, explain how the concentration gradient of water vapour changes.',
        ],
      },
      questions: [
        mcq('easy', 'Which blood vessel carries oxygenated blood from the lungs to the heart?', ['Pulmonary artery', 'Pulmonary vein', 'Aorta', 'Vena cava'], 1, 'The pulmonary vein returns oxygenated blood from the lungs to the left atrium.'),
        short('medium', 'Explain how the structure of an alveolus helps efficient gas exchange.', 'Alveoli have a large total surface area, walls one cell thick, a moist lining and a dense capillary network that maintains a steep concentration gradient.', [
          ['Large surface area', ['surface area']],
          ['Thin walls, one cell thick, short diffusion distance', ['thin', 'one cell', 'diffusion distance']],
          ['Good blood supply maintains concentration gradient', ['blood supply', 'capillary', 'concentration gradient']],
        ]),
      ],
    }),
    topic({
      slug: 'respiration-and-gas-exchange',
      title: 'Respiration & Gas Exchange',
      summary: 'Compare aerobic and anaerobic respiration, and explain how breathing movements ventilate the lungs.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Respiration is a series of enzyme-controlled reactions that release energy from glucose in every living cell. Aerobic respiration uses oxygen and releases more energy per glucose molecule than anaerobic respiration.',
          'Gas exchange in the lungs relies on ventilation: the diaphragm and intercostal muscles change the volume and pressure of the thorax, moving air into and out of the alveoli.',
        ],
        keyPoints: [
          'Aerobic respiration occurs in mitochondria and releases energy for muscle contraction, active transport and growth.',
          'Anaerobic respiration in muscles produces lactic acid and less energy; in yeast it produces ethanol and carbon dioxide.',
          'Inhaling: diaphragm contracts and flattens, external intercostal muscles contract, volume increases, pressure falls, air enters.',
          'Exhaling is the reverse: diaphragm relaxes and domes upwards, volume decreases, pressure rises, air leaves.',
        ],
        definitions: [
          { term: 'Respiration', meaning: 'The enzyme-controlled breakdown of glucose in cells to release energy.' },
          { term: 'Oxygen debt', meaning: 'The extra oxygen needed after anaerobic respiration to break down the accumulated lactic acid.' },
          { term: 'Ventilation', meaning: 'The movement of air into and out of the lungs.' },
        ],
        formulas: [
          { name: 'Aerobic respiration', latex: '\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\rightarrow 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\text{energy}', note: 'About 38 ATP per glucose in theory; exam answers usually say “more energy”.' },
          { name: 'Anaerobic respiration in muscles', latex: '\\text{C}_6\\text{H}_{12}\\text{O}_6 \\rightarrow 2\\text{C}_3\\text{H}_6\\text{O}_3 + \\text{energy}', note: 'Lactic acid is later broken down using extra oxygen.' },
        ],
        workedExamples: [
          {
            title: 'Comparing energy release',
            problem: 'Explain why a sprinter breathes deeply for several minutes after a race.',
            steps: [
              'During the race, muscles respire anaerobically because oxygen supply cannot meet demand.',
              'Lactic acid accumulates, contributing to muscle fatigue and an oxygen debt.',
              'After the race, deep breathing supplies extra oxygen to break down lactic acid, mainly in the liver.',
              'The oxygen debt is repaid and lactic acid is converted to glucose and glycogen or oxidised to carbon dioxide and water.',
            ],
            answer: 'Extra oxygen is needed to oxidise the lactic acid that built up during anaerobic respiration.',
          },
        ],
        commonMistakes: [
          'Writing “respiration makes energy” instead of “releases energy from glucose”.',
          'Confusing breathing (ventilation) with respiration (a cellular chemical process).',
          'Mixing up the pressure changes during inhalation: volume increases so pressure decreases.',
        ],
        examTips: [
          'Use the wording “energy is released” rather than “energy is produced” or “made”.',
          'For breathing questions, always state the muscle movement, volume change, pressure change and resulting air movement.',
        ],
      },
      questions: [
        mcq('easy', 'Which equation represents anaerobic respiration in yeast?', ['Glucose → lactic acid + energy', 'Glucose + oxygen → carbon dioxide + water + energy', 'Glucose → ethanol + carbon dioxide + energy', 'Lactic acid + oxygen → carbon dioxide + water + energy'], 2, 'Yeast respires anaerobically to produce ethanol and carbon dioxide, a process used in brewing and baking.'),
        structured('medium', 'Describe how the diaphragm and intercostal muscles cause air to enter the lungs during inhalation.', 'The diaphragm contracts and flattens while the external intercostal muscles contract, moving the ribcage up and out. The volume of the thorax increases, so the pressure inside the lungs falls below atmospheric pressure. Air then moves down the trachea and bronchi into the alveoli.', [
          ['Diaphragm contracts and flattens', ['diaphragm', 'contract', 'flatten']],
          ['Intercostal muscles contract, ribcage moves up and out', ['intercostal', 'ribcage', 'up']],
          ['Thorax volume increases', ['volume increases', 'volume of the thorax increases', 'larger volume']],
          ['Pressure falls below atmospheric and air enters', ['pressure', 'falls', 'decreases', 'air enters']],
        ]),
      ],
    }),
    topic({
      slug: 'genetics-and-inheritance',
      title: 'Genetics & Inheritance',
      summary: 'Use monohybrid crosses, Punnett squares and pedigree reasoning to explain inheritance and variation.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Genes are sections of DNA that code for proteins and are passed from parents to offspring. Alleles are different versions of a gene, and the combination of alleles an organism carries is its genotype.',
          'In monohybrid crosses, a Punnett square predicts the expected ratios of offspring genotypes and phenotypes. You must be able to distinguish dominant, recessive, homozygous and heterozygous.',
        ],
        keyPoints: [
          'A dominant allele is expressed even when only one copy is present; a recessive allele is expressed only when both copies are recessive.',
          'A monohybrid cross between two heterozygotes gives a 3:1 phenotypic ratio.',
          'A test cross with a homozygous recessive individual reveals whether a dominant phenotype is homozygous or heterozygous.',
          'Meiosis produces gametes with half the chromosome number, and random fertilisation creates genetic variation.',
        ],
        definitions: [
          { term: 'Genotype', meaning: 'The genetic makeup of an organism for a particular gene, such as AA, Aa or aa.' },
          { term: 'Phenotype', meaning: 'The observable characteristics of an organism, resulting from its genotype and the environment.' },
          { term: 'Allele', meaning: 'One of two or more alternative forms of a gene.' },
        ],
        formulas: [
          { name: 'Expected phenotypic ratio (heterozygous cross)', latex: 'Aa \\times Aa \\rightarrow 3\\text{ dominant} : 1\\text{ recessive}', note: 'Genotypic ratio $1AA : 2Aa : 1aa$.' },
          { name: 'Probability from a Punnett square', latex: 'P(\\text{event}) = \\frac{\\text{number of favourable outcomes}}{\\text{total number of outcomes}}', note: 'Each equally likely box represents 25%.' },
        ],
        workedExamples: [
          {
            title: 'A monohybrid cross in pea plants',
            problem: 'In pea plants, tall (T) is dominant to short (t). Two heterozygous tall plants are crossed. Predict the expected genotype and phenotype ratios of the offspring.',
            steps: [
              'Parent genotypes: $Tt \\times Tt$.',
              'Gametes from each parent: $T$ or $t$.',
              'Punnett square gives $TT$, $Tt$, $Tt$, $tt$.',
              'Genotype ratio $1TT : 2Tt : 1tt$; phenotype ratio 3 tall : 1 short.',
            ],
            answer: 'Genotypes 1 TT : 2 Tt : 1 tt; phenotypes 3 tall : 1 short.',
          },
        ],
        commonMistakes: [
          'Writing gametes as “Tt” instead of a single allele (T or t).',
          'Confusing genotype ratio (1:2:1) with phenotype ratio (3:1).',
          'Assuming a dominant phenotype must have two dominant alleles; it could be heterozygous.',
        ],
        examTips: [
          'Always define the symbols you use and show the parent genotypes, gametes and offspring clearly.',
          'For pedigree questions, shade affected individuals and work backwards from any affected child with unaffected parents (recessive pattern).',
        ],
      },
      questions: [
        mcq('easy', 'In a cross between two heterozygous parents (Aa × Aa), what proportion of offspring are expected to show the recessive phenotype?', ['25%', '50%', '75%', '100%'], 0, 'Only the aa genotype shows the recessive phenotype, and it makes up 1 of the 4 equally likely outcomes, so 25%.'),
        short('medium', 'A brown-eyed man whose mother had blue eyes marries a blue-eyed woman. Brown (B) is dominant to blue (b). Determine the man’s genotype and the probability of a blue-eyed child.', 'The man must be heterozygous (Bb) because he inherited a recessive allele from his blue-eyed mother. The woman is homozygous recessive (bb). A cross Bb × bb gives Bb, Bb, bb, bb, so the probability of a blue-eyed child (bb) is 1/2 or 50%.', [
          ['Man is heterozygous (Bb)', ['heterozygous', 'carrier', 'one dominant']],
          ['Woman is homozygous recessive (bb)', ['homozygous recessive', 'woman is bb', 'two recessive']],
          ['Probability 50% / 1/2', ['50%', '1/2', '0.5']],
        ]),
      ],
    }),
    topic({
      slug: 'ecology-and-ecosystems',
      title: 'Ecology & Ecosystems',
      summary: 'Interpret food webs, energy pyramids and nutrient cycles, and explain how human activity affects ecosystems.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Ecology studies how organisms interact with each other and their environment. Energy enters most ecosystems through photosynthesis and flows through food chains, while nutrients are recycled.',
          'Only about 10% of energy is transferred between trophic levels because energy is lost in respiration, movement, excretion and uneaten parts. This explains why food chains are short and top carnivores are few.',
        ],
        keyPoints: [
          'Producers convert light energy into chemical energy; consumers obtain energy by feeding on other organisms.',
          'Energy is lost at each trophic level, so pyramids of energy are always widest at the base.',
          'The carbon cycle involves photosynthesis, respiration, feeding, decomposition and combustion.',
          'Bioaccumulation occurs when non-biodegradable toxins become more concentrated at higher trophic levels.',
        ],
        definitions: [
          { term: 'Ecosystem', meaning: 'A community of organisms interacting with each other and with their non-living environment.' },
          { term: 'Trophic level', meaning: 'The position an organism occupies in a food chain.' },
          { term: 'Decomposer', meaning: 'An organism such as a bacterium or fungus that breaks down dead material and returns nutrients to the environment.' },
        ],
        formulas: [
          { name: 'Energy transfer efficiency', latex: '\\text{Efficiency} = \\frac{\\text{energy at higher trophic level}}{\\text{energy at lower trophic level}} \\times 100\\%', note: 'Typically around 10%.' },
          { name: 'Population estimate (capture–recapture)', latex: 'N = \\frac{M \\times C}{R}', note: '$M$ marked initially, $C$ captured second time, $R$ marked in second sample.' },
        ],
        workedExamples: [
          {
            title: 'Calculating energy transfer efficiency',
            problem: 'A food chain has 20 000 kJ of energy in the producers and 1 600 kJ in the primary consumers. Calculate the percentage efficiency of energy transfer.',
            steps: [
              'Efficiency $= \\frac{\\text{energy in primary consumers}}{\\text{energy in producers}} \\times 100\\%$.',
              'Efficiency $= \\frac{1600}{20000} \\times 100\\% = 8\\%$.',
            ],
            answer: '$8\\%$',
          },
        ],
        commonMistakes: [
          'Drawing pyramids of biomass as always pyramid-shaped — a single large tree can support many insects, giving an inverted pyramid of numbers.',
          'Forgetting to include decomposers when describing nutrient cycling.',
          'Confusing a population (one species) with a community (all species in an area).',
        ],
        examTips: [
          'When explaining energy loss, give at least two named reasons (respiration, movement, excretion, undigested material).',
          'For capture–recapture assumptions, mention no migration, no births or deaths, and marks not affecting survival.',
        ],
      },
      questions: [
        mcq('easy', 'What is the main reason food chains rarely have more than four or five trophic levels?', ['There are not enough producers', 'Energy is lost at each trophic level', 'Predators are always larger', 'Decomposers consume all energy'], 1, 'Around 90% of energy is lost between trophic levels, so little energy remains to support higher levels.'),
        short('medium', 'Explain how deforestation can increase the concentration of carbon dioxide in the atmosphere.', 'Fewer trees means less carbon dioxide is removed by photosynthesis. Burning or decaying felled trees releases stored carbon as carbon dioxide, while cattle farming on cleared land adds methane.', [
          ['Less photosynthesis removes less carbon dioxide', ['photosynthesis', 'less carbon dioxide', 'removed']],
          ['Burning or decay releases carbon dioxide', ['burning', 'decay', 'releases', 'combustion']],
        ]),
      ],
    }),
  ],
};
