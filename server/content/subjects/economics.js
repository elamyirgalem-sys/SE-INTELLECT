import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'economics',
  name: 'Economics',
  icon: 'ChartNoAxesCombined',
  color: '#5B6C4A',
  tagline: 'Scarcity, markets and policy',
  description:
    'Analyse how individuals, firms and governments allocate scarce resources, and evaluate economic decisions with clear reasoning.',
  topics: [
    topic({
      slug: 'basic-economic-problem',
      title: 'The Basic Economic Problem',
      summary: 'Explain scarcity, choice and opportunity cost, and compare how market, planned and mixed economies allocate resources.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The basic economic problem is that resources are scarce relative to unlimited wants. Every society must decide what to produce, how to produce it and for whom.',
          'Different economic systems answer these questions differently. A market economy relies on price signals and private enterprise; a planned economy relies on government decisions; most real economies are mixed.',
        ],
        keyPoints: [
          'Land, labour, capital and enterprise are scarce factors of production.',
          'Opportunity cost is the next best alternative given up whenever a choice is made.',
          'Market economies use the price mechanism to allocate resources; planned economies use central planning.',
          'Mixed economies combine private enterprise with government provision and regulation.',
        ],
        definitions: [
          { term: 'Scarcity', meaning: 'The limited availability of resources relative to unlimited human wants.' },
          { term: 'Opportunity cost', meaning: 'The benefit lost from the next best alternative when a choice is made.' },
          { term: 'Factors of production', meaning: 'The resources used to produce goods and services: land, labour, capital and enterprise.' },
        ],
        formulas: [
          { name: 'Production possibility frontier', latex: '\\text{Points on the PPF} = \\text{productive efficiency}', note: 'Points inside the curve show unemployed resources; points beyond are currently unattainable.' },
          { name: 'Opportunity cost of one more unit', latex: '\\text{OC} = \\frac{\\Delta \\text{good Y}}{\\Delta \\text{good X}}', note: 'The slope of the production possibility frontier.' },
        ],
        workedExamples: [
          {
            title: 'Using a production possibility frontier',
            problem: 'An economy can produce either 100 tonnes of wheat or 50 tonnes of rice, or any combination along a straight-line PPF. What is the opportunity cost of producing 10 more tonnes of wheat?',
            steps: [
              'The trade-off is 50 tonnes of rice given up for 100 tonnes of wheat.',
              'Opportunity cost per tonne of wheat $= \\frac{50}{100} = 0.5$ tonnes of rice.',
              'So 10 more tonnes of wheat costs $10 \\times 0.5 = 5$ tonnes of rice.',
            ],
            answer: '5 tonnes of rice.',
          },
        ],
        commonMistakes: [
          'Saying a country has “no resources” when it means resources are scarce relative to wants.',
          'Confusing a movement along the PPF (reallocation) with an outward shift (economic growth).',
          'Treating opportunity cost as a money cost rather than the value of the foregone alternative.',
        ],
        examTips: [
          'Use the three economic questions — what, how and for whom — to structure answers about economic systems.',
          'When evaluating a market economy, mention both efficiency benefits and market failures such as inequality and externalities.',
        ],
      },
      questions: [
        mcq('easy', 'What is the fundamental economic problem?', ['Too much money chasing too few goods', 'Unlimited wants and scarce resources', 'Governments taxing too heavily', 'Firms making too much profit'], 1, 'The basic economic problem is scarcity: resources are limited while human wants are unlimited, so choices must be made.'),
        short('medium', 'Explain the difference between a market economy and a planned economy.', 'In a market economy, resources are allocated mainly by the price mechanism and private firms responding to consumer demand. In a planned economy, the government decides what is produced, how, and for whom, and owns most resources.', [
          ['Market economy uses price mechanism or private firms', ['price mechanism', 'private', 'market forces', 'demand and supply']],
          ['Planned economy government decides allocation', ['government', 'state', 'central plan', 'planned']],
        ]),
      ],
    }),
    topic({
      slug: 'demand-supply-and-equilibrium',
      title: 'Demand, Supply & Equilibrium',
      summary: 'Explain the laws of demand and supply, distinguish shifts from movements, and analyse equilibrium and elasticity.',
      estMinutes: 40,
      diagram: 'supplyDemand',
      content: {
        overview: [
          'Demand is the quantity of a good consumers are willing and able to buy at each price. Supply is the quantity producers are willing and able to sell at each price. The interaction of demand and supply determines the equilibrium price and quantity.',
          'A movement along a demand or supply curve is caused by a change in the good’s own price. A shift of the curve is caused by non-price factors such as income, tastes, technology or input costs.',
        ],
        keyPoints: [
          'Demand curves slope downwards; supply curves slope upwards.',
          'An increase in demand raises both equilibrium price and quantity; an increase in supply lowers price and raises quantity.',
          'A price above equilibrium creates a surplus; a price below equilibrium creates a shortage.',
          'Price elasticity of demand measures responsiveness of quantity demanded to a change in price.',
        ],
        definitions: [
          { term: 'Equilibrium price', meaning: 'The price at which quantity demanded equals quantity supplied.' },
          { term: 'Extension of demand', meaning: 'A movement along the demand curve caused by a fall in price, increasing quantity demanded.' },
          { term: 'Price elasticity of demand', meaning: 'The responsiveness of quantity demanded to a change in price, calculated as percentage change in quantity demanded divided by percentage change in price.' },
        ],
        formulas: [
          { name: 'Price elasticity of demand', latex: 'PED = \\frac{\\%\\Delta Q_d}{\\%\\Delta P}', note: 'Ignore the negative sign; $|PED| > 1$ is elastic, $|PED| < 1$ is inelastic.' },
          { name: 'Price elasticity of supply', latex: 'PES = \\frac{\\%\\Delta Q_s}{\\%\\Delta P}', note: 'Supply is elastic when firms can respond quickly to price changes.' },
        ],
        workedExamples: [
          {
            title: 'Calculating price elasticity of demand',
            problem: 'When the price of a product rises from $10 to $11, quantity demanded falls from 500 to 400 units. Calculate PED and state whether demand is elastic or inelastic, and what happens to total revenue.',
            steps: [
              'Percentage change in price $= \\frac{1}{10} \\times 100\\% = 10\\%$.',
              'Percentage change in quantity demanded $= \\frac{-100}{500} \\times 100\\% = -20\\%$.',
              '$PED = \\frac{-20\\%}{10\\%} = -2$, so $|PED| = 2 > 1$ and demand is elastic.',
              'Total revenue falls from $10 \\times 500 = \\$5\\,000$ to $11 \\times 400 = \\$4\\,400$, which is consistent with elastic demand.',
            ],
            answer: 'PED = −2; demand is elastic and total revenue falls from $5 000 to $4 400.',
          },
        ],
        commonMistakes: [
          'Saying a price change shifts the demand curve; a price change causes movement along the curve.',
          'Forgetting to use percentage changes when calculating elasticity.',
          'Assuming an increase in supply always lowers price without considering whether demand also shifts.',
        ],
        examTips: [
          'When drawing diagrams, label both axes, the curves and the new equilibrium, and shift only the curve(s) affected.',
          'For elasticity, link the result to revenue: elastic demand means a price cut raises total revenue; inelastic demand means a price rise raises revenue.',
        ],
      },
      questions: [
        mcq('easy', 'Which factor would cause the supply curve for coffee to shift to the right?', ['A rise in the wage of coffee pickers', 'A fall in the price of coffee beans', 'An increase in consumer income', 'A successful advertising campaign for coffee'], 1, 'A fall in input costs such as coffee beans reduces costs of production and increases supply at every price, shifting the supply curve right.'),
        structured('medium', 'Using a demand and supply diagram, explain the effect on the market for electric cars of a fall in the price of batteries.', 'A fall in battery prices reduces the cost of producing electric cars, so supply increases and the supply curve shifts to the right. At the original price there is excess supply, which pushes the equilibrium price down and the equilibrium quantity up.', [
          ['Identifies supply increases or shifts right', ['supply increases', 'shift right', 'shifts right', 'supply curve shifts']],
          ['Explains lower production costs', ['cost', 'cheaper', 'battery', 'production']],
          ['Price falls and quantity rises', ['price falls', 'price down', 'lower price', 'price decreases', 'quantity increases', 'quantity rises', 'quantity up']],
        ]),
      ],
    }),
    topic({
      slug: 'elasticity',
      title: 'Elasticity',
      summary: 'Calculate and interpret price, income and cross elasticity, and apply elasticity to pricing and tax decisions.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Elasticity measures how responsive one variable is to a change in another. Price elasticity of demand (PED) is the most examined, but income elasticity (YED) and cross elasticity (XED) also explain how demand responds to income and substitute prices.',
          'Elasticity matters for business revenue and government tax policy. If demand is inelastic, firms can raise price and increase revenue; if demand is elastic, a price rise reduces revenue.',
        ],
        keyPoints: [
          'PED = percentage change in quantity demanded ÷ percentage change in price.',
          'Demand is elastic when |PED| > 1 and inelastic when |PED| < 1.',
          'Goods with many substitutes, luxury status or a large share of income tend to have more elastic demand.',
          'YED > 1 indicates a luxury good; 0 < YED < 1 indicates a necessity; YED < 0 indicates an inferior good.',
        ],
        definitions: [
          { term: 'Elastic demand', meaning: 'Demand where the percentage change in quantity demanded is greater than the percentage change in price (|PED| > 1).' },
          { term: 'Inelastic demand', meaning: 'Demand where the percentage change in quantity demanded is smaller than the percentage change in price (|PED| < 1).' },
          { term: 'Cross elasticity of demand', meaning: 'The responsiveness of demand for one good to a change in the price of another good.' },
        ],
        formulas: [
          { name: 'PED', latex: 'PED = \\frac{\\%\\Delta Q_d}{\\%\\Delta P}', note: 'Use $|PED|$ to judge elasticity.' },
          { name: 'YED', latex: 'YED = \\frac{\\%\\Delta Q_d}{\\%\\Delta Y}', note: 'Negative values indicate inferior goods.' },
          { name: 'XED', latex: 'XED = \\frac{\\%\\Delta Q_d \\text{ of good A}}{\\%\\Delta P \\text{ of good B}}', note: 'Positive for substitutes, negative for complements.' },
        ],
        workedExamples: [
          {
            title: 'Using elasticity to predict revenue',
            problem: 'A cinema raises ticket prices by 10%. PED is estimated at −0.5. Explain the likely effect on ticket sales and total revenue.',
            steps: [
              'Quantity demanded falls by $0.5 \\times 10\\% = 5\\%$.',
              'Demand is inelastic because $|PED| < 1$.',
              'The percentage fall in quantity is smaller than the percentage rise in price, so total revenue increases.',
            ],
            answer: 'Ticket sales fall by about 5%, and total revenue rises because demand is inelastic.',
          },
        ],
        commonMistakes: [
          'Ignoring the negative sign when deciding whether demand is elastic or inelastic; use the absolute value.',
          'Calculating percentage change using the new value as the denominator; use the original value.',
          'Assuming all price rises increase revenue; this is only true when demand is inelastic.',
        ],
        examTips: [
          'In calculations, state the formula, substitute and comment on the economic meaning of the number.',
          'Use elasticity to evaluate tax policy: taxing inelastic goods raises more revenue but may be regressive.',
        ],
      },
      questions: [
        mcq('easy', 'If the price of a good rises by 5% and quantity demanded falls by 15%, what is the price elasticity of demand?', ['0.33', '−3.0 (elastic)', '−0.33 (inelastic)', '3.0 (inelastic)'], 1, 'PED = −15% ÷ 5% = −3.0. Since |PED| > 1, demand is elastic.'),
        short('medium', 'Explain why the demand for insulin is likely to be price inelastic.', 'Insulin is an essential medicine for people with diabetes and has few close substitutes, so consumers must buy a similar quantity even if the price rises. It also forms a small share of most patients’ income and is needed for survival.', [
          ['Essential or necessary good', ['essential', 'necessary', 'survival', 'must']],
          ['Few substitutes or no alternatives', ['substitute', 'alternative']],
        ]),
      ],
    }),
    topic({
      slug: 'production-costs-and-market-structures',
      title: 'Production, Costs & Market Structures',
      summary: 'Explain costs, economies of scale and the spectrum of competition from perfect competition to monopoly.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Firms combine inputs to produce output. In the short run at least one factor is fixed, so firms face fixed and variable costs. In the long run all factors can vary, allowing firms to benefit from economies of scale.',
          'Market structure describes the degree of competition in a market. At one extreme, perfect competition has many small firms and identical products; at the other, a monopoly has a single dominant seller and high barriers to entry.',
        ],
        keyPoints: [
          'Fixed costs do not vary with output; variable costs do. Total cost = fixed + variable costs.',
          'Average cost falls as output rises when there are economies of scale, giving larger firms a cost advantage.',
          'A monopoly can set prices and earn supernormal profit in the long run because barriers to entry protect it.',
          'Competition tends to lower prices, increase choice and encourage innovation, but firms may lack the scale to compete globally.',
        ],
        definitions: [
          { term: 'Fixed costs', meaning: 'Costs that do not change with the level of output in the short run, such as rent.' },
          { term: 'Economies of scale', meaning: 'The fall in average cost per unit as a firm’s scale of output increases.' },
          { term: 'Barriers to entry', meaning: 'Factors that make it difficult for new firms to enter a market, such as high start-up costs or brand loyalty.' },
        ],
        formulas: [
          { name: 'Total, average and marginal cost', latex: 'TC = FC + VC, \\quad AC = \\frac{TC}{Q}, \\quad MC = \\frac{\\Delta TC}{\\Delta Q}', note: '$Q$ is output.' },
          { name: 'Supernormal profit', latex: '\\text{Supernormal profit} = \\text{total revenue} - \\text{total costs (including opportunity cost)}', note: 'Normal profit is the minimum return needed to keep a firm in business.' },
        ],
        workedExamples: [
          {
            title: 'Calculating costs and economies of scale',
            problem: 'A firm has fixed costs of $20 000 and variable costs of $6 per unit. Calculate average cost at 2 000 units and at 4 000 units, and comment.',
            steps: [
              'At 2 000 units: $TC = 20\\,000 + (6 \\times 2\\,000) = 32\\,000$; $AC = 32\\,000 \\div 2\\,000 = \\$16$.',
              'At 4 000 units: $TC = 20\\,000 + (6 \\times 4\\,000) = 44\\,000$; $AC = 44\\,000 \\div 4\\,000 = \\$11$.',
              'Average cost falls from $16 to $11 as fixed costs are spread over more units, illustrating economies of scale.',
            ],
            answer: 'Average cost falls from $16 to $11 per unit as output doubles.',
          },
        ],
        commonMistakes: [
          'Classifying rent as a variable cost in the short run; it is fixed.',
          'Saying monopolies are always bad; they may generate economies of scale and fund research, but can exploit consumers.',
          'Confusing normal profit with zero accounting profit; normal profit includes the opportunity cost of the entrepreneur.',
        ],
        examTips: [
          'When evaluating market structures, consider effects on price, choice, quality, innovation and efficiency.',
          'Use diagrams to show cost curves if asked; label fixed, variable, average and marginal costs clearly.',
        ],
      },
      questions: [
        mcq('easy', 'Which of the following is a barrier to entry into a market?', ['Many small firms in the market', 'Low consumer loyalty', 'High start-up costs', 'Homogeneous products'], 2, 'High start-up costs make it expensive for new firms to enter, acting as a barrier to entry.'),
        short('medium', 'Explain one possible benefit and one possible drawback of a monopoly to consumers.', 'Benefit: a large firm may enjoy economies of scale and pass lower costs on through lower prices, or fund research and development leading to better products. Drawback: without competition, the monopolist may charge higher prices, restrict output or offer poorer service.', [
          ['Benefit: lower prices from economies of scale or innovation', ['economies of scale', 'lower price', 'research', 'innovation', 'better product']],
          ['Drawback: higher prices or reduced choice and quality', ['higher price', 'restrict output', 'less choice', 'poorer quality', 'exploit']],
        ]),
      ],
    }),
    topic({
      slug: 'macroeconomic-indicators',
      title: 'Macroeconomic Indicators',
      summary: 'Interpret GDP, inflation, unemployment and the balance of payments, and explain the aims of government policy.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Macroeconomics studies the economy as a whole. Governments aim for economic growth, low inflation, low unemployment and a sustainable balance of payments, though these objectives can conflict.',
          'GDP measures total output; real GDP adjusts for inflation. Inflation is a sustained rise in the general price level, and unemployment measures people willing and able to work who cannot find a job.',
        ],
        keyPoints: [
          'Real GDP per capita is a better measure of living standards than total GDP, but ignores income inequality and environmental costs.',
          'Demand-pull inflation occurs when aggregate demand exceeds aggregate supply; cost-push inflation arises from rising production costs.',
          'Fiscal policy uses government spending and taxation; monetary policy uses interest rates and the money supply.',
          'A current account deficit means a country spends more on imports than it earns from exports.',
        ],
        definitions: [
          { term: 'Inflation', meaning: 'A sustained increase in the general price level of goods and services over time.' },
          { term: 'GDP', meaning: 'Gross domestic product: the total value of goods and services produced in a country over a period.' },
          { term: 'Fiscal policy', meaning: 'The use of government spending and taxation to influence the economy.' },
        ],
        formulas: [
          { name: 'Real GDP', latex: '\\text{Real GDP} = \\frac{\\text{Nominal GDP}}{\\text{price index}} \\times 100', note: 'Removes the effect of inflation.' },
          { name: 'Inflation rate', latex: '\\text{Inflation} = \\frac{\\text{CPI}_{t} - \\text{CPI}_{t-1}}{\\text{CPI}_{t-1}} \\times 100\\%', note: 'Measured using a consumer prices index.' },
          { name: 'Unemployment rate', latex: '\\text{Unemployment rate} = \\frac{\\text{unemployed}}{\\text{labour force}} \\times 100\\%', note: 'The labour force includes employed and unemployed people.' },
        ],
        workedExamples: [
          {
            title: 'Calculating real GDP and inflation',
            problem: 'A country’s nominal GDP rises from $500 billion to $550 billion while the price index rises from 100 to 110. Calculate the real GDP in the second year and the inflation rate.',
            steps: [
              'Real GDP $= \\frac{550}{110} \\times 100 = \\$500$ billion.',
              'Inflation $= \\frac{110 - 100}{100} \\times 100\\% = 10\\%$.',
              'Nominal GDP rose by 10%, but real GDP did not change because prices rose by 10%.',
            ],
            answer: 'Real GDP = $500 billion; inflation = 10%.',
          },
        ],
        commonMistakes: [
          'Treating nominal GDP growth as economic growth without adjusting for inflation.',
          'Saying inflation means all prices rise; it is the average price level that rises.',
          'Confusing fiscal policy (government budget) with monetary policy (interest rates).',
        ],
        examTips: [
          'Evaluate policies by considering time lags, conflicting objectives and the state of the economy.',
          'Use real-world examples of inflation or unemployment to illustrate your points.',
        ],
      },
      questions: [
        mcq('easy', 'Which policy is an example of monetary policy?', ['Increasing government spending on schools', 'Raising income tax', 'Increasing the central bank interest rate', 'Cutting welfare benefits'], 2, 'Monetary policy is conducted by the central bank and involves interest rates and the money supply. The others are fiscal policy.'),
        short('medium', 'Explain one reason why real GDP per capita may overstate the standard of living in a country.', 'Real GDP per capita is an average and ignores income inequality: a few very wealthy people may raise the average while many citizens remain poor. It also excludes unpaid work and environmental costs.', [
          ['Ignores income inequality or distribution', ['inequality', 'unequal', 'average', 'distribution']],
          ['Excludes unpaid work or environmental costs', ['unpaid', 'environment', 'pollution', 'informal', 'shadow']],
        ]),
      ],
    }),
    topic({
      slug: 'international-trade-and-development',
      title: 'International Trade & Development',
      summary: 'Explain the gains from trade, protectionism, exchange rates and the characteristics of economic development.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Countries trade because they can specialise in goods and services where they have a comparative advantage, raising total output and widening consumer choice. Trade can be free or restricted by tariffs, quotas and subsidies.',
          'Development is broader than economic growth: it includes improvements in living standards, education, health, infrastructure and reduced inequality. Many developing countries depend heavily on primary exports, leaving them vulnerable to price fluctuations.',
        ],
        keyPoints: [
          'Comparative advantage explains why trade benefits both countries even if one is more efficient at everything.',
          'Tariffs are taxes on imports; quotas are physical limits on imports; subsidies lower domestic firms’ costs.',
          'A depreciation of a currency makes exports cheaper and imports more expensive, potentially improving the current account.',
          'Development indicators include HDI, literacy rates, life expectancy and income distribution, not just GDP.',
        ],
        definitions: [
          { term: 'Comparative advantage', meaning: 'The ability of a country to produce a good at a lower opportunity cost than another country.' },
          { term: 'Tariff', meaning: 'A tax imposed on imported goods.' },
          { term: 'Protectionism', meaning: 'Government policies that restrict international trade to protect domestic industries.' },
        ],
        formulas: [
          { name: 'Terms of trade', latex: '\\text{Terms of trade} = \\frac{\\text{index of export prices}}{\\text{index of import prices}} \\times 100', note: 'A rise means a country can buy more imports per unit of exports.' },
          { name: 'Exchange rate conversion', latex: '\\text{Price in foreign currency} = \\text{price in domestic currency} \\times \\text{exchange rate}', note: 'Depreciation lowers the foreign-currency price of exports.' },
        ],
        workedExamples: [
          {
            title: 'Analysing a currency depreciation',
            problem: 'A country’s currency depreciates from $1 = KSh 100 to $1 = KSh 120. A Kenyan tea exporter sells tea for KSh 12 000 per box. Calculate the dollar price before and after depreciation and explain the effect on exports.',
            steps: [
              'Before: $12\\,000 \\div 100 = \\$120$ per box.',
              'After: $12\\,000 \\div 120 = \\$100$ per box.',
              'The dollar price falls by 16.7%, making Kenyan tea cheaper for foreign buyers and potentially increasing export demand.',
            ],
            answer: 'The price falls from $120 to $100, making exports more price-competitive abroad.',
          },
        ],
        commonMistakes: [
          'Confusing absolute advantage with comparative advantage; trade benefits follow from comparative advantage.',
          'Assuming depreciation always improves the trade balance; demand for exports may be inelastic in the short run.',
          'Equating economic growth with development; growth is only one component of development.',
        ],
        examTips: [
          'Evaluate protectionism by weighing protection of infant industries and jobs against higher prices and reduced choice.',
          'Use specific development indicators when assessing whether growth has improved living standards.',
        ],
      },
      questions: [
        mcq('easy', 'What is a tariff?', ['A limit on the quantity of imports', 'A tax on imported goods', 'A subsidy paid to exporters', 'A fixed exchange rate'], 1, 'A tariff is a tax on imports, which raises their price and can protect domestic producers.'),
        short('medium', 'Explain one advantage and one disadvantage of free trade for a developing country.', 'Advantage: free trade gives consumers access to cheaper imports and lets producers specialise in goods where they have a comparative advantage, increasing output and choice. Disadvantage: domestic infant industries may struggle to compete with established foreign firms, and the country may become dependent on volatile primary exports.', [
          ['Advantage: cheaper imports, choice or specialisation', ['cheaper', 'choice', 'specialis', 'comparative advantage', 'export']],
          ['Disadvantage: infant industries or dependence on volatile exports', ['infant', 'compete', 'depend', 'volatile', 'primary']],
        ]),
      ],
    }),
  ],
};
