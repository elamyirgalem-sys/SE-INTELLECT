import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'geography',
  name: 'Geography',
  icon: 'Globe2',
  color: '#4E7A5D',
  tagline: 'People, places and environments',
  description:
    'Investigate the physical and human processes that shape our world, and interpret maps, data and fieldwork evidence with confidence.',
  topics: [
    topic({
      slug: 'map-skills-and-fieldwork',
      title: 'Map Skills & Fieldwork',
      summary: 'Use grid references, scale, contour lines and fieldwork methods to investigate places and collect reliable data.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Maps are essential geographical tools. You need to read grid references, measure distances using scale, interpret contour lines and relief, and describe patterns in human and physical features.',
          'Fieldwork turns geographical questions into evidence. A good investigation has a clear aim, a sampling strategy, accurate data collection and an honest evaluation of limitations and bias.',
        ],
        keyPoints: [
          'Four-figure grid references identify a square; six-figure references pinpoint a location within it. Read eastings before northings (“along the corridor, up the stairs”).',
          'A scale of 1:50 000 means 1 cm on the map represents 50 000 cm (0.5 km) on the ground.',
          'Contour lines join points of equal height; closely spaced contours indicate steep slopes.',
          'Sampling methods include random, systematic (along a transect) and stratified sampling.',
        ],
        definitions: [
          { term: 'Grid reference', meaning: 'A pair of coordinates using eastings and northings to locate a feature on a map.' },
          { term: 'Relief', meaning: 'The height and shape of the land, shown by contour lines, spot heights and shading.' },
          { term: 'Transect', meaning: 'A line along which data are collected at regular intervals to investigate change across an area.' },
        ],
        formulas: [
          { name: 'Map distance to real distance', latex: '\\text{real distance} = \\text{map distance} \\times \\text{scale factor}', note: 'Convert to km by dividing cm by 100 000 for a 1:50 000 map.' },
          { name: 'Mean (average)', latex: '\\bar{x} = \\frac{\\sum x}{n}', note: 'Used to summarise fieldwork measurements.' },
        ],
        workedExamples: [
          {
            title: 'Using map scale',
            problem: 'On a 1:50 000 map, the distance between two villages measures 7.4 cm. Calculate the real distance in kilometres.',
            steps: [
              'Real distance in cm $= 7.4 \\times 50\\,000 = 370\\,000$ cm.',
              'Convert to metres: $370\\,000 \\div 100 = 3\\,700$ m.',
              'Convert to kilometres: $3\\,700 \\div 1000 = 3.7$ km.',
            ],
            answer: '3.7 km.',
          },
        ],
        commonMistakes: [
          'Reading northings before eastings in a grid reference.',
          'Forgetting to convert centimetres to kilometres when using scale.',
          'Drawing conclusions from a small or biased sample without acknowledging the limitation.',
        ],
        examTips: [
          'When describing a map pattern, use compass directions, named places and specific figures.',
          'Evaluate fieldwork by discussing sample size, weather, equipment errors and whether the data are representative.',
        ],
      },
      questions: [
        mcq('easy', 'On a 1:25 000 map, 4 cm represents what real-world distance?', ['100 m', '1 km', '4 km', '10 km'], 1, '4 cm × 25 000 = 100 000 cm = 1 000 m = 1 km.'),
        short('medium', 'Explain one advantage and one disadvantage of systematic sampling along a transect.', 'Advantage: it collects data at regular intervals across a clear environmental gradient, making patterns easy to see and reducing bias in where samples are taken. Disadvantage: it may miss features that do not lie on the transect line, and it can be time-consuming.', [
          ['Advantage: shows patterns or reduces bias', ['pattern', 'gradient', 'regular', 'bias', 'change']],
          ['Disadvantage: may miss features or be time-consuming', ['miss', 'not on the line', 'time', 'limited']],
        ]),
      ],
    }),
    topic({
      slug: 'plate-tectonics-and-landforms',
      title: 'Plate Tectonics & Landforms',
      summary: 'Explain plate boundaries, earthquakes, volcanoes and the formation of fold mountains, trenches and islands.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The Earth’s crust is divided into tectonic plates that move slowly over the mantle due to convection currents. Most earthquakes and volcanoes occur along plate boundaries, where plates collide, separate or slide past each other.',
          'Different boundaries produce distinctive landforms: fold mountains and ocean trenches at destructive margins, mid-ocean ridges at constructive margins, and transform faults at conservative margins.',
        ],
        keyPoints: [
          'Destructive (convergent) margins: denser oceanic crust subducts beneath continental crust, forming trenches, volcanoes and fold mountains.',
          'Constructive (divergent) margins: plates move apart and magma rises to form new crust and mid-ocean ridges.',
          'Conservative (transform) margins: plates slide past each other, causing earthquakes but rarely volcanoes.',
          'The focus is where an earthquake originates underground; the epicentre is the point on the surface directly above it.',
        ],
        definitions: [
          { term: 'Subduction', meaning: 'The sinking of denser oceanic crust beneath continental or another oceanic plate at a destructive margin.' },
          { term: 'Fold mountain', meaning: 'A mountain range formed when sedimentary layers are compressed and buckled at a collision margin.' },
          { term: 'Epicentre', meaning: 'The point on the Earth’s surface directly above the focus of an earthquake.' },
        ],
        formulas: [
          { name: 'Plate movement rate', latex: '\\text{Rate} = \\frac{\\text{distance}}{\\text{time}}', note: 'Plates typically move a few centimetres per year.' },
          { name: 'Earthquake magnitude', latex: '\\text{Magnitude is logarithmic: } +1 \\approx 10\\times \\text{amplitude}', note: 'The Richter scale is logarithmic, not linear.' },
        ],
        workedExamples: [
          {
            title: 'Explaining volcano formation at a destructive margin',
            problem: 'Explain how an explosive volcano forms where an oceanic plate meets a continental plate.',
            steps: [
              'The denser oceanic plate subducts beneath the continental plate, forming a deep ocean trench.',
              'As the slab sinks, it melts, generating magma that is less dense than the surrounding rock.',
              'The magma rises through cracks in the continental crust.',
              'Pressure builds up and the volcano erupts explosively because the magma is viscous and gas-rich.',
            ],
            answer: 'Subduction → melting → rising magma → pressure release → explosive eruption.',
          },
        ],
        commonMistakes: [
          'Confusing the focus (underground) with the epicentre (surface).',
          'Saying plates float on liquid magma; they move slowly over the semi-molten mantle.',
          'Assuming all volcanoes are explosive; shield volcanoes at constructive margins tend to have runny lava and gentler eruptions.',
        ],
        examTips: [
          'Use named examples, such as the Himalayas for collision, the Andes for subduction or the Mid-Atlantic Ridge for constructive margins.',
          'For “how” questions, write the sequence as clear cause-and-effect steps.',
        ],
      },
      questions: [
        mcq('easy', 'At which type of plate margin do earthquakes occur as plates slide past one another?', ['Constructive margin', 'Destructive margin', 'Conservative margin', 'Collision margin'], 2, 'At conservative (transform) margins plates slide past each other, releasing friction and causing earthquakes, but little or no volcanic activity.'),
        structured('medium', 'Explain how fold mountains are formed at a collision margin.', 'Two continental plates move towards each other because convection currents in the mantle push them together. Neither plate is dense enough to subduct, so the sedimentary rocks between them are compressed and buckled upwards into fold mountains. The process can also cause earthquakes.', [
          ['Plates move together', ['move towards', 'collide', 'converge', 'push']],
          ['Neither plate subducts; sediments compressed', ['neither', 'compress', 'sediment', 'buckle', 'fold']],
          ['Rocks uplifted into fold mountains', ['uplift', 'fold mountain', 'pushed up', 'rise']],
        ]),
      ],
    }),
    topic({
      slug: 'weather-climate-and-ecosystems',
      title: 'Weather, Climate & Ecosystems',
      summary: 'Distinguish weather from climate, explain rainfall types, climate graphs and the adaptations of organisms in major biomes.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Weather describes short-term atmospheric conditions; climate is the average pattern over many years. Both are influenced by latitude, altitude, distance from the sea, ocean currents and prevailing winds.',
          'Ecosystems are shaped by climate, soil and vegetation. Tropical rainforests, savannas, deserts and Mediterranean regions each support distinctive plant and animal adaptations.',
        ],
        keyPoints: [
          'Convectional rainfall occurs when heated air rises, cools and condenses, often in the tropics.',
          'Relief rainfall forms when moist air is forced up a mountain; the leeward side lies in a rain shadow.',
          'Frontal rainfall occurs when warm air rises over cooler air along a front.',
          'Climate graphs show average monthly temperature (line) and precipitation (bars) for a location.',
        ],
        definitions: [
          { term: 'Climate', meaning: 'The average weather conditions of a place over a long period, usually 30 years or more.' },
          { term: 'Rain shadow', meaning: 'The drier area on the leeward side of a mountain range where descending air warms and reduces rainfall.' },
          { term: 'Biome', meaning: 'A large ecological region characterised by its climate and dominant vegetation, such as a tropical rainforest.' },
        ],
        formulas: [
          { name: 'Annual temperature range', latex: '\\text{Range} = T_{\\max} - T_{\\min}', note: 'Use average monthly temperatures.' },
          { name: 'Total annual rainfall', latex: '\\text{Total} = \\sum \\text{monthly rainfall}', note: 'Sum the twelve monthly values.' },
        ],
        workedExamples: [
          {
            title: 'Interpreting a climate graph',
            problem: 'A climate graph shows average monthly temperatures peaking at 28 °C in July and falling to 14 °C in January, with most rain in December and January. Describe the climate pattern and suggest a likely location.',
            steps: [
              'Temperatures are mild in winter and warm in summer, with a range of $28 - 14 = 14^\\circ$C.',
              'Rainfall is concentrated in winter months, while summers are relatively dry.',
              'This pattern of hot, dry summers and mild, wet winters is typical of a Mediterranean climate, such as southern Spain or Cape Town.',
            ],
            answer: 'Mediterranean climate: hot dry summers, mild wet winters, annual range 14 °C.',
          },
        ],
        commonMistakes: [
          'Using “weather” and “climate” interchangeably.',
          'Reading temperature from the bar axis and rainfall from the line axis on a climate graph.',
          'Describing a location’s climate without quoting figures from the graph.',
        ],
        examTips: [
          'Always quote data (temperature and rainfall figures) when describing a climate graph.',
          'Link plant adaptations directly to the climate challenge: water storage in deserts, drip tips in rainforests, fire-resistant bark in savannas.',
        ],
      },
      questions: [
        mcq('easy', 'What type of rainfall occurs when moist air is forced to rise over a mountain range?', ['Convectional rainfall', 'Frontal rainfall', 'Relief rainfall', 'Cyclonic rainfall'], 2, 'Relief (orographic) rainfall forms when air is forced upwards by high ground, cools, condenses and falls as rain on the windward side.'),
        short('medium', 'Explain two adaptations of plants in a tropical rainforest.', 'Many trees have drip-tip leaves, which shed heavy rain quickly and discourage fungi and algae from growing on the leaf surface. Tall trunks and buttress roots help trees reach sunlight in the dense canopy and support their height in thin, nutrient-poor soils.', [
          ['Drip-tip leaves or waxy leaves', ['drip tip', 'drip-tip', 'waxy', 'shed water']],
          ['Tall trunks, buttress roots or climbing plants for light/support', ['tall', 'buttress', 'canopy', 'light', 'support', 'liana']],
        ]),
      ],
    }),
    topic({
      slug: 'population-urbanisation-and-migration',
      title: 'Population, Urbanisation & Migration',
      summary: 'Interpret population pyramids, explain demographic transition and evaluate the causes and consequences of urbanisation and migration.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Population distribution and structure are shaped by birth rates, death rates and migration. Population pyramids show the age and sex structure of a population and help predict future needs for schools, healthcare and housing.',
          'Urbanisation is the increasing proportion of people living in towns and cities. It is driven by rural–urban migration and natural increase, and brings both opportunities and challenges.',
        ],
        keyPoints: [
          'Natural increase = birth rate − death rate (per 1000 per year).',
          'A wide-based population pyramid indicates a youthful, rapidly growing population; a narrow base indicates an ageing population.',
          'Push factors drive people away from a place; pull factors attract them to a destination.',
          'Rapid urbanisation can outstrip housing and services, creating informal settlements and pressure on infrastructure.',
        ],
        definitions: [
          { term: 'Birth rate', meaning: 'The number of live births per 1000 people per year.' },
          { term: 'Urbanisation', meaning: 'The increasing proportion of a country’s population living in urban areas.' },
          { term: 'Push factor', meaning: 'A negative condition that encourages people to leave their current location.' },
        ],
        formulas: [
          { name: 'Natural increase rate', latex: '\\text{NIR} = \\text{birth rate} - \\text{death rate}', note: 'Expressed per 1000 people per year.' },
          { name: 'Population density', latex: '\\text{Density} = \\frac{\\text{population}}{\\text{area}}', note: 'People per square kilometre.' },
          { name: 'Population growth', latex: 'P_{\\text{new}} = P_{\\text{old}} + (\\text{births} - \\text{deaths}) + (\\text{immigration} - \\text{emigration})', note: 'Natural increase plus net migration.' },
        ],
        workedExamples: [
          {
            title: 'Calculating natural increase',
            problem: 'A country has a birth rate of 38 per 1000 and a death rate of 12 per 1000. Calculate the natural increase rate and explain one implication for the country.',
            steps: [
              'Natural increase rate $= 38 - 12 = 26$ per 1000 per year, or 2.6%.',
              'A high natural increase means the population is growing rapidly and has a youthful structure.',
              'The country will need to invest in schools, healthcare and eventually jobs and housing for the growing number of young people.',
            ],
            answer: '26 per 1000 per year (2.6%); rapid population growth creates high demand for schools, healthcare and jobs.',
          },
        ],
        commonMistakes: [
          'Confusing natural increase with total population growth, which also includes net migration.',
          'Describing population pyramids by shape without linking the shape to age structure and services.',
          'Listing push and pull factors without explaining how they influence a specific migration stream.',
        ],
        examTips: [
          'For population pyramid questions, compare the width of the bars at different age groups and explain what that means for dependency and services.',
          'Evaluate urbanisation by weighing economic opportunities against housing, sanitation and congestion problems.',
        ],
      },
      questions: [
        mcq('easy', 'Which formula correctly calculates natural increase?', ['Birth rate + death rate', 'Birth rate − death rate', 'Immigration − emigration', 'Population ÷ area'], 1, 'Natural increase is the birth rate minus the death rate, expressed per 1000 people per year.'),
        short('medium', 'Explain one challenge caused by rapid urbanisation in a developing city.', 'Rapid urbanisation can cause a shortage of affordable housing, leading to the growth of informal settlements with insecure tenure and limited access to clean water and sanitation. This puts pressure on health services and increases the risk of disease.', [
          ['Housing shortage or informal settlements', ['housing', 'slum', 'informal settlement', 'shanty']],
          ['Pressure on services such as water, sanitation or health', ['water', 'sanitation', 'health', 'services', 'infrastructure', 'disease']],
        ]),
      ],
    }),
    topic({
      slug: 'economic-activity-and-development',
      title: 'Economic Activity & Development',
      summary: 'Compare primary, secondary, tertiary and quaternary activities, and evaluate measures of development and global inequality.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Economic activity is classified into primary (extracting raw materials), secondary (manufacturing), tertiary (services) and quaternary (knowledge and research) sectors. As economies develop, employment typically shifts from primary to secondary and then to tertiary sectors.',
          'Development is multidimensional. GDP per capita, HDI, literacy, life expectancy and access to clean water each reveal different aspects of wellbeing, and no single measure tells the whole story.',
        ],
        keyPoints: [
          'The Clark–Fisher model describes the shift in employment from primary to secondary to tertiary as economies develop.',
          'The Human Development Index combines income, education and life expectancy into a single score between 0 and 1.',
          'Transnational corporations (TNCs) can bring investment and jobs but may also exploit cheap labour and repatriate profits.',
          'Fair trade and investment in education and infrastructure are strategies to reduce the development gap.',
        ],
        definitions: [
          { term: 'Development gap', meaning: 'The difference in standards of living and economic development between richer and poorer countries or regions.' },
          { term: 'Quaternary sector', meaning: 'Economic activities involving knowledge, research, information technology and consultancy.' },
          { term: 'Human Development Index (HDI)', meaning: 'A composite measure of development based on income per capita, education and life expectancy.' },
        ],
        formulas: [
          { name: 'GDP per capita', latex: '\\text{GDP per capita} = \\frac{\\text{GDP}}{\\text{population}}', note: 'An average; it hides inequality.' },
          { name: 'HDI', latex: '\\text{HDI} = \\frac{\\text{health index} + \\text{education index} + \\text{income index}}{3}', note: 'Each component is scored between 0 and 1.' },
        ],
        workedExamples: [
          {
            title: 'Comparing development indicators',
            problem: 'Country A has GDP per capita of $2 000 and an HDI of 0.52. Country B has GDP per capita of $2 400 and an HDI of 0.78. Explain why HDI may give a better picture of development.',
            steps: [
              'Country B has slightly higher income per capita, but its HDI is much higher.',
              'HDI includes education and health as well as income, so it reflects whether income is being converted into wellbeing.',
              'GDP per capita alone ignores inequality, unpaid work and environmental costs, so it can overstate living standards in Country A.',
            ],
            answer: 'HDI captures health and education alongside income, giving a broader view of human development than GDP per capita alone.',
          },
        ],
        commonMistakes: [
          'Treating GDP per capita as a complete measure of wellbeing.',
          'Classifying tourism as secondary; it is a tertiary service.',
          'Assuming all TNC investment is beneficial; evaluate working conditions, environmental impact and profit repatriation.',
        ],
        examTips: [
          'Use specific indicators with figures when comparing development.',
          'For “evaluate” questions, give both sides and a clear judgement linked to the context.',
        ],
      },
      questions: [
        mcq('easy', 'A software developer designing a new app is working in which sector?', ['Primary', 'Secondary', 'Tertiary', 'Quaternary'], 3, 'Research, design and knowledge-based activities such as software development belong to the quaternary sector.'),
        short('medium', 'Explain one advantage and one disadvantage of a transnational corporation (TNC) investing in a developing country.', 'Advantage: the TNC creates jobs and brings investment, tax revenue and new skills, which can stimulate local businesses. Disadvantage: profits may be sent back to the TNC’s home country, and jobs may be low-paid or insecure with weak environmental protection.', [
          ['Advantage: jobs, investment or skills', ['jobs', 'employment', 'investment', 'skills', 'tax', 'infrastructure']],
          ['Disadvantage: profit repatriation, low pay or environmental damage', ['profit', 'repatriat', 'low pay', 'exploit', 'environment', 'insecure']],
        ]),
      ],
    }),
    topic({
      slug: 'rivers-and-coastal-environments',
      title: 'Rivers & Coastal Environments',
      summary: 'Explain river and coastal processes, landform formation and the costs and benefits of flood and coastal management.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Rivers shape the land through erosion, transport and deposition. Their long profiles are steeper in the upper course and flatter near the mouth, and distinctive landforms such as waterfalls, meanders and deltas form along their course.',
          'Coasts are shaped by waves, tides and currents. Constructive waves build beaches; destructive waves erode headlands, creating caves, arches, stacks and wave-cut platforms. Management strategies aim to protect people and property while balancing cost and environmental impact.',
        ],
        keyPoints: [
          'Hydraulic action, abrasion, attrition and solution are the four processes of erosion.',
          'A waterfall forms where a band of hard rock overlies softer rock; the softer rock is undercut to create an overhang and a plunge pool.',
          'Longshore drift moves sediment along a coast in a zigzag pattern determined by the prevailing wind.',
          'Hard engineering (sea walls, groynes) is expensive but effective; soft engineering (beach nourishment, managed retreat) works with natural processes.',
        ],
        definitions: [
          { term: 'Hydraulic action', meaning: 'The force of moving water forcing air into cracks in rocks, weakening and breaking them apart.' },
          { term: 'Longshore drift', meaning: 'The movement of sediment along a coastline by waves approaching at an angle.' },
          { term: 'Deposition', meaning: 'The dropping of transported material when a river or wave loses energy.' },
        ],
        formulas: [
          { name: 'River discharge', latex: 'Q = A \\times v', note: 'Cross-sectional area $\\times$ velocity, measured in m³/s.' },
          { name: 'Wave frequency', latex: 'f = \\frac{\\text{number of waves}}{\\text{time}}', note: 'Waves per minute or per second.' },
        ],
        workedExamples: [
          {
            title: 'Explaining waterfall retreat',
            problem: 'Explain how a waterfall forms and retreats upstream.',
            steps: [
              'Hard rock overlies softer rock; the river erodes the softer rock more quickly by hydraulic action and abrasion.',
              'This undercuts the softer rock, leaving an overhang of hard rock.',
              'The unsupported overhang collapses under gravity, and the fallen rocks swirl in the plunge pool, deepening it and further eroding the base.',
              'Repeated collapse causes the waterfall to retreat upstream, leaving a steep gorge.',
            ],
            answer: 'Undercutting of soft rock → collapse of hard rock overhang → plunge-pool erosion → upstream retreat and gorge formation.',
          },
        ],
        commonMistakes: [
          'Confusing attrition (rocks colliding and breaking into smaller pieces) with abrasion (rocks scraping the bed and banks).',
          'Saying groynes stop longshore drift completely; they slow it and starve beaches further along the coast.',
          'Describing coastal management benefits without acknowledging costs or impacts on other areas.',
        ],
        examTips: [
          'Use a sequence of labelled diagrams when explaining landform formation.',
          'For management evaluation, consider cost, effectiveness, lifespan, environmental impact and who benefits.',
        ],
      },
      questions: [
        mcq('easy', 'Which process involves rocks carried by a river colliding with each other and breaking into smaller pieces?', ['Hydraulic action', 'Abrasion', 'Attrition', 'Solution'], 2, 'Attrition is the wearing down of rock particles as they collide with one another in the river.'),
        structured('medium', 'Explain how longshore drift moves material along a coastline.', 'Waves approach the beach at an angle driven by the prevailing wind, carrying sediment up the beach in the direction of the swash. The backwash returns the sediment straight down the beach under gravity. This zigzag movement transports material gradually along the coast.', [
          ['Waves approach at an angle due to prevailing wind', ['angle', 'prevailing wind', 'diagonal']],
          ['Swash carries sediment up the beach at an angle', ['swash', 'up the beach']],
          ['Backwash returns sediment perpendicular/straight down', ['backwash', 'straight down', 'perpendicular', 'gravity']],
          ['Repeated zigzag movement moves material along coast', ['zigzag', 'along the coast', 'alongshore']],
        ]),
      ],
    }),
  ],
};
