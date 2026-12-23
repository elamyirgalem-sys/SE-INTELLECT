import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'business-studies',
  name: 'Business Studies',
  icon: 'Briefcase',
  color: '#8A5A44',
  tagline: 'Enterprise, management and markets',
  description:
    'Understand how businesses start, organise, finance and market themselves, and evaluate decisions using real business contexts.',
  topics: [
    topic({
      slug: 'business-activity-and-enterprise',
      title: 'Business Activity & Enterprise',
      summary: 'Explain why businesses exist, how they add value and why entrepreneurs matter in a changing business environment.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Businesses combine scarce resources — land, labour, capital and enterprise — to produce goods and services that satisfy needs and wants. They exist to add value, so that revenue exceeds costs and a profit can be made.',
          'Enterprise is the willingness to take risks and organise resources to start a new venture. Entrepreneurs spot opportunities, innovate and accept the possibility of failure in return for potential reward.',
        ],
        keyPoints: [
          'The four factors of production are land, labour, capital and enterprise.',
          'Adding value is the difference between the selling price and the cost of inputs; it allows a business to cover costs and make a profit.',
          'Businesses exist in a dynamic environment shaped by technology, competition, regulation and consumer tastes.',
          'Opportunity cost is the benefit given up when choosing one option over another.',
        ],
        definitions: [
          { term: 'Enterprise', meaning: 'The factor of production that organises the other factors and takes the risk of starting a business.' },
          { term: 'Adding value', meaning: 'The difference between the price a product sells for and the cost of the materials and components used to make it.' },
          { term: 'Opportunity cost', meaning: 'The next best alternative foregone when a business or consumer makes a choice.' },
        ],
        formulas: [
          { name: 'Added value', latex: '\\text{Added value} = \\text{selling price} - \\text{cost of inputs}', note: 'Not the same as profit, which also deducts other costs.' },
          { name: 'Profit', latex: '\\text{Profit} = \\text{total revenue} - \\text{total costs}', note: 'Revenue $=$ price $\\times$ quantity sold.' },
        ],
        workedExamples: [
          {
            title: 'Calculating added value and profit',
            problem: 'A bakery sells 200 loaves a day at $2.50 each. Ingredients cost $0.80 per loaf and other daily costs are $180. Calculate the added value per loaf and the daily profit.',
            steps: [
              'Added value per loaf $= 2.50 - 0.80 = \\$1.70$.',
              'Total revenue $= 200 \\times 2.50 = \\$500$.',
              'Total costs $= (200 \\times 0.80) + 180 = 160 + 180 = \\$340$.',
              'Profit $= 500 - 340 = \\$160$ per day.',
            ],
            answer: R`Added value $= \$1.70$ per loaf; daily profit $= \$160$.`,
          },
        ],
        commonMistakes: [
          'Treating added value and profit as the same thing; added value only subtracts input costs.',
          'Confusing needs (essential for survival) with wants (desirable but not essential).',
          'Forgetting that opportunity cost applies to businesses as well as consumers.',
        ],
        examTips: [
          'When asked why a business adds value, give a benefit such as charging a higher price, differentiating the product or building brand loyalty.',
          'Use the business context in every answer: refer to the product, market and customers named in the case study.',
        ],
      },
      questions: [
        mcq('easy', 'Which of the following is a factor of production?', ['Profit', 'Enterprise', 'Revenue', 'Demand'], 1, 'The four factors of production are land, labour, capital and enterprise. Profit and revenue are outcomes, not factors.'),
        short('medium', 'Explain one benefit to a small café of adding value to its products.', 'Adding value, for example by using premium ingredients and attractive presentation, allows the café to charge a higher price and still cover its costs, increasing the margin available for profit and helping it stand out from competitors.', [
          ['Gives a way of adding value in context', ['premium', 'brand', 'packaging', 'service', 'quality', 'presentation']],
          ['Explains benefit such as higher price or differentiation', ['higher price', 'charge more', 'profit', 'differentiat', 'stand out', 'margin']],
        ]),
      ],
    }),
    topic({
      slug: 'forms-of-business-organisation',
      title: 'Forms of Business Organisation',
      summary: 'Compare sole traders, partnerships, private and public limited companies, and explain franchising and public corporations.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The legal structure of a business affects who owns it, who controls it, how it is financed and who bears the risk. The main forms are sole traders, partnerships, private limited companies (Ltd) and public limited companies (Plc).',
          'As businesses grow, they may change structure to raise finance or limit liability. Each form involves trade-offs between control, privacy, liability and access to capital.',
        ],
        keyPoints: [
          'Unlimited liability means the owner’s personal assets can be used to pay business debts; limited liability protects personal assets.',
          'A sole trader has full control and keeps all profits but bears all risk and has limited finance sources.',
          'A Plc can sell shares to the public, raising large amounts of capital, but faces greater regulation and potential loss of control.',
          'A franchisee buys the right to use a franchisor’s brand and systems in return for fees and a share of revenue.',
        ],
        definitions: [
          { term: 'Limited liability', meaning: 'The owner’s financial responsibility is limited to the amount invested in the business; personal assets are protected.' },
          { term: 'Dividend', meaning: 'A share of profit paid to shareholders.' },
          { term: 'Franchise', meaning: 'A licence to operate a business using another company’s brand, products and systems.' },
        ],
        formulas: [
          { name: 'Market capitalisation', latex: '\\text{Market cap} = \\text{share price} \\times \\text{number of shares}', note: 'Used to value a public limited company.' },
          { name: 'Dividend per share', latex: '\\text{Dividend per share} = \\frac{\\text{total dividends paid}}{\\text{number of shares}}', note: 'A return to shareholders.' },
        ],
        workedExamples: [
          {
            title: 'Choosing a legal structure',
            problem: 'Two friends want to open a plumbing business. They expect steady growth but want to keep control and avoid complicated paperwork. Recommend a suitable legal structure and justify your answer.',
            steps: [
              'A partnership allows both friends to share capital, skills and responsibilities.',
              'Control remains with the partners, and there is less regulation than for a limited company.',
              'However, a traditional partnership has unlimited liability, so they may prefer a private limited company if they want to protect personal assets.',
              'Given their wish to avoid paperwork, a partnership with a written partnership agreement is likely the best fit.',
            ],
            answer: 'A partnership is suitable because the friends can share skills and control with minimal regulation, though they should be aware of unlimited liability.',
          },
        ],
        commonMistakes: [
          'Saying a private limited company can sell shares on the stock exchange; only a Plc can do that.',
          'Confusing shareholders (owners) with managers (who run the business day to day).',
          'Assuming limited liability means the business cannot fail; it only limits the owners’ personal losses.',
        ],
        examTips: [
          'For “recommend” questions, give a clear choice, justify it using the context, and mention one drawback or condition.',
          'Learn at least two advantages and two disadvantages of each main legal form.',
        ],
      },
      questions: [
        mcq('easy', 'Which business form offers limited liability and can sell shares to the general public?', ['Sole trader', 'Partnership', 'Private limited company', 'Public limited company'], 3, 'A public limited company (Plc) has limited liability and can offer shares to the public on a stock exchange.'),
        short('medium', 'Explain one advantage and one disadvantage of operating as a sole trader.', 'Advantage: the owner has complete control and keeps all profits. Disadvantage: the owner has unlimited liability, so personal assets are at risk if the business owes money.', [
          ['Advantage: control or keeps all profits', ['control', 'keeps all', 'all profit', 'decisions']],
          ['Disadvantage: unlimited liability', ['unlimited liability', 'personal assets', 'personal possessions']],
        ]),
      ],
    }),
    topic({
      slug: 'marketing-and-market-research',
      title: 'Marketing & Market Research',
      summary: 'Use the marketing mix, segmentation and market research to explain how businesses identify and satisfy customer needs.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Marketing identifies customer needs and finds profitable ways to satisfy them. It covers the marketing mix — product, price, place and promotion — and the process of segmentation and targeting.',
          'Market research reduces uncertainty. Primary research collects new data directly from customers; secondary research uses existing data. Each has strengths and limitations in cost, accuracy and speed.',
        ],
        keyPoints: [
          'Market segmentation divides customers into groups with similar characteristics, such as age, income or lifestyle.',
          'The four Ps must work together: a premium product needs pricing, distribution and promotion that match its positioning.',
          'Primary research is tailored and up to date but can be costly and time-consuming.',
          'Secondary research is cheaper and quicker but may be outdated or not specific to the business’s needs.',
        ],
        definitions: [
          { term: 'Marketing mix', meaning: 'The combination of product, price, place and promotion used to market a product.' },
          { term: 'Market segmentation', meaning: 'Dividing a market into distinct groups of buyers with similar needs or characteristics.' },
          { term: 'Unique selling point (USP)', meaning: 'A feature that makes a product different from and more attractive than its competitors.' },
        ],
        formulas: [
          { name: 'Market share', latex: '\\text{Market share} = \\frac{\\text{business sales}}{\\text{total market sales}} \\times 100\\%', note: 'Can be measured by revenue or volume.' },
          { name: 'Market size', latex: '\\text{Market size} = \\text{number of customers} \\times \\text{average spend}', note: 'Or total units sold $\\times$ average price.' },
        ],
        workedExamples: [
          {
            title: 'Calculating market share',
            problem: 'A company sells 12 000 units in a market where total sales are 80 000 units. Calculate its market share and explain one way it could increase this share.',
            steps: [
              'Market share $= \\frac{12\\,000}{80\\,000} \\times 100\\% = 15\\%$.',
              'To increase share, the business could strengthen its USP or target a new segment.',
              'For example, promoting a loyalty scheme could encourage repeat purchases and attract competitors’ customers.',
            ],
            answer: '15%. Market share could be increased through a clearer USP, targeted promotion or a loyalty scheme.',
          },
        ],
        commonMistakes: [
          'Describing the four Ps as separate decisions rather than a coordinated mix.',
          'Calling a questionnaire “secondary research”; questionnaires collect primary data.',
          'Ignoring the reliability of a small sample when evaluating market research.',
        ],
        examTips: [
          'For market research evaluation, comment on sample size, bias, cost and whether the data answers the specific question.',
          'When recommending a marketing mix, link each P to the target segment identified in the case study.',
        ],
      },
      questions: [
        mcq('easy', 'Which of the following is an example of secondary market research?', ['A customer questionnaire', 'A focus group interview', 'Government population statistics', 'A taste-testing survey'], 2, 'Secondary research uses data that already exists, such as government statistics. The other options collect new primary data.'),
        short('medium', 'Explain one advantage of using social media for promotion.', 'Social media can reach a large, targeted audience at a relatively low cost, and it allows a business to measure engagement through likes, shares and click-through rates.', [
          ['Mentions wide or targeted reach', ['reach', 'target', 'large audience', 'many people']],
          ['Mentions low cost or measurable results', ['low cost', 'cheap', 'inexpensive', 'measure', 'engagement', 'feedback']],
        ]),
      ],
    }),
    topic({
      slug: 'operations-and-production',
      title: 'Operations & Production',
      summary: 'Compare production methods, explain efficiency, quality management and the factors affecting location and scale.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Operations management turns inputs into finished goods and services efficiently. Businesses choose between job, batch, flow and lean production depending on the product, volume and degree of customisation required.',
          'Efficiency means producing more output from the same inputs. Quality management, inventory control and appropriate technology help businesses reduce waste, satisfy customers and lower costs.',
        ],
        keyPoints: [
          'Job production makes one unique item at a time; batch production makes groups of identical items; flow production is continuous and highly automated.',
          'Lean production reduces waste in all its forms, including overproduction, waiting and defects.',
          'Quality control inspects output at the end, while quality assurance builds quality into every stage of production.',
          'Economies of scale are the cost advantages that arise as output increases.',
        ],
        definitions: [
          { term: 'Productivity', meaning: 'Output per unit of input, such as output per worker per hour.' },
          { term: 'Economies of scale', meaning: 'The reduction in average cost per unit as a business grows and increases output.' },
          { term: 'Just-in-time (JIT)', meaning: 'An inventory system in which materials arrive just as they are needed, minimising stock holding.' },
        ],
        formulas: [
          { name: 'Productivity', latex: '\\text{Productivity} = \\frac{\\text{total output}}{\\text{number of workers}}', note: 'Often expressed as output per worker per period.' },
          { name: 'Average cost', latex: '\\text{Average cost} = \\frac{\\text{total cost}}{\\text{output}}', note: 'Falls when fixed costs are spread over more units.' },
          { name: 'Capacity utilisation', latex: '\\text{Capacity utilisation} = \\frac{\\text{actual output}}{\\text{maximum possible output}} \\times 100\\%', note: 'High utilisation can lower unit costs but leaves little slack.' },
        ],
        workedExamples: [
          {
            title: 'Calculating productivity and average cost',
            problem: 'A factory employs 25 workers who produce 1 500 units per day. Total daily costs are $9 000. Calculate labour productivity and average cost per unit.',
            steps: [
              'Productivity $= \\frac{1500}{25} = 60$ units per worker per day.',
              'Average cost $= \\frac{9000}{1500} = \\$6.00$ per unit.',
            ],
            answer: R`$60$ units per worker per day; average cost $= \$6.00$.`,
          },
        ],
        commonMistakes: [
          'Confusing productivity with production; productivity is output per input.',
          'Saying flow production always lowers costs regardless of demand; high fixed costs can be wasteful if demand is low.',
          'Mixing up quality control (end-of-line inspection) with quality assurance (quality built into the process).',
        ],
        examTips: [
          'Link production method to the product: bespoke furniture suits job production, while bottled water suits flow production.',
          'Evaluate JIT by mentioning both reduced storage costs and the risk of production stopping if deliveries are delayed.',
        ],
      },
      questions: [
        mcq('easy', 'Which production method is most suitable for a tailor making a bespoke wedding dress?', ['Flow production', 'Batch production', 'Job production', 'Mass production'], 2, 'Job production makes one unique product at a time to a customer’s specific requirements, which suits a bespoke wedding dress.'),
        structured('medium', 'Explain two benefits to a car manufacturer of using just-in-time (JIT) inventory control.', 'JIT reduces warehouse space and storage costs because components arrive just as they are needed. It also reduces the risk of stock becoming obsolete or damaged, freeing up cash for other uses.', [
          ['Reduces storage or warehousing costs', ['storage', 'warehouse', 'space', 'holding cost', 'rent']],
          ['Reduces risk of obsolete or damaged stock', ['obsolete', 'damaged', 'wastage', 'waste']],
          ['Frees up cash or working capital', ['cash', 'working capital', 'frees up']],
        ]),
      ],
    }),
    topic({
      slug: 'finance-and-accounting',
      title: 'Finance & Accounting',
      summary: 'Identify sources of finance, calculate break-even and use cash-flow forecasts and ratios to judge business performance.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Businesses need finance to start, operate and grow. Sources range from personal savings and retained profit to bank loans, overdrafts, venture capital and share issues. The right choice depends on the purpose, time period and cost.',
          'Financial statements and ratios help owners, managers and investors judge liquidity, profitability and risk. Break-even analysis shows the output at which total revenue equals total costs.',
        ],
        keyPoints: [
          'Short-term finance covers day-to-day needs; long-term finance funds assets and expansion.',
          'Break-even output = fixed costs ÷ contribution per unit, where contribution = selling price − variable cost per unit.',
          'A cash-flow forecast predicts monthly inflows and outflows; a negative closing balance indicates a cash shortage.',
          'Gross profit margin considers cost of sales; net profit margin also deducts overheads and expenses.',
        ],
        definitions: [
          { term: 'Break-even point', meaning: 'The level of output at which total revenue equals total costs, so the business makes neither a profit nor a loss.' },
          { term: 'Contribution', meaning: 'The amount each unit sold contributes towards covering fixed costs, equal to selling price minus variable cost per unit.' },
          { term: 'Liquidity', meaning: 'The ability of a business to pay its short-term debts as they fall due.' },
        ],
        formulas: [
          { name: 'Break-even output', latex: '\\text{Break-even} = \\frac{\\text{fixed costs}}{\\text{selling price} - \\text{variable cost per unit}}', note: 'The denominator is the contribution per unit.' },
          { name: 'Margin of safety', latex: '\\text{Margin of safety} = \\text{actual output} - \\text{break-even output}', note: 'Shows how far sales can fall before a loss is made.' },
          { name: 'Profit margins', latex: '\\text{Gross margin} = \\frac{\\text{gross profit}}{\\text{revenue}} \\times 100\\%, \\quad \\text{Net margin} = \\frac{\\text{net profit}}{\\text{revenue}} \\times 100\\%', note: 'Compare over time or with competitors.' },
        ],
        workedExamples: [
          {
            title: 'Calculating break-even and margin of safety',
            problem: 'A business has fixed costs of $12 000, sells its product for $20 and has variable costs of $8 per unit. It expects to sell 1 500 units. Calculate the break-even output and margin of safety.',
            steps: [
              'Contribution per unit $= 20 - 8 = \\$12$.',
              'Break-even output $= \\frac{12\\,000}{12} = 1\\,000$ units.',
              'Margin of safety $= 1\\,500 - 1\\,000 = 500$ units.',
            ],
            answer: 'Break-even = 1 000 units; margin of safety = 500 units.',
          },
        ],
        commonMistakes: [
          'Using total variable costs instead of variable cost per unit in the break-even formula.',
          'Confusing profit with cash; a profitable business can still run out of cash.',
          'Mixing up gross profit (revenue minus cost of sales) with net profit (after all expenses).',
        ],
        examTips: [
          'Show the formula, substitution and answer for every calculation.',
          'When evaluating a finance source, consider cost, control, repayment terms and whether the finance is short or long term.',
        ],
      },
      questions: [
        mcq('easy', 'A product sells for $15 and has variable costs of $9 per unit. What is the contribution per unit?', ['$24', '$9', '$6', '$15'], 2, 'Contribution = selling price − variable cost per unit = 15 − 9 = $6.'),
        structured('medium', 'A firm has fixed costs of $18 000, selling price $25 and variable cost $10 per unit. (a) Calculate break-even output. (b) Calculate the profit if 1 500 units are sold.', 'Contribution = 25 − 10 = $15. (a) Break-even = 18 000 ÷ 15 = 1 200 units. (b) Total contribution = 1 500 × 15 = $22 500; profit = 22 500 − 18 000 = $4 500.', [
          ['Calculates contribution $15', ['15']],
          ['(a) Break-even 1200 units', ['1200', '1,200', '1 200']],
          ['(b) Total contribution $22 500 or profit formula', ['22500', '22,500', '22 500']],
          ['(b) Profit $4 500', ['4500', '4,500', '4 500']],
        ]),
      ],
    }),
    topic({
      slug: 'human-resource-management',
      title: 'Human Resource Management',
      summary: 'Explain recruitment, training, motivation theories and how organisational structure affects performance.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'People are central to business success. Human resource management covers workforce planning, recruitment and selection, training, appraisal and motivation.',
          'Motivated employees are more productive and less likely to leave. Financial methods such as piece rates and bonuses, and non-financial methods such as teamwork, job enrichment and praise, can both improve motivation.',
        ],
        keyPoints: [
          'A job description lists duties and responsibilities; a person specification lists the qualities and qualifications required.',
          'Internal recruitment is cheaper and quicker but limits the pool of new ideas; external recruitment brings fresh talent but costs more.',
          'Maslow’s hierarchy arranges needs from physiological needs up to self-actualisation; lower needs must be met before higher ones motivate.',
          'Herzberg distinguishes hygiene factors (which prevent dissatisfaction) from motivators (which create satisfaction).',
        ],
        definitions: [
          { term: 'Staff turnover', meaning: 'The proportion of employees who leave a business over a period, usually expressed as a percentage.' },
          { term: 'Job enrichment', meaning: 'Giving employees more responsibility and variety so that work is more satisfying.' },
          { term: 'Appraisal', meaning: 'A formal review of an employee’s performance and development needs, usually with their manager.' },
        ],
        formulas: [
          { name: 'Labour turnover', latex: '\\text{Turnover} = \\frac{\\text{number of employees leaving}}{\\text{average number of employees}} \\times 100\\%', note: 'High turnover increases recruitment and training costs.' },
          { name: 'Labour productivity', latex: '\\text{Productivity} = \\frac{\\text{output}}{\\text{number of employees}}', note: 'Compare over time to judge the effect of training or motivation.' },
        ],
        workedExamples: [
          {
            title: 'Calculating labour turnover',
            problem: 'A company has an average of 80 employees. During the year, 12 employees left. Calculate the labour turnover rate and explain one possible consequence.',
            steps: [
              'Turnover $= \\frac{12}{80} \\times 100\\% = 15\\%$.',
              'One consequence is higher recruitment and training costs because the business must replace and induct 12 workers.',
              'It may also reduce productivity while new staff learn their roles.',
            ],
            answer: '15%; higher recruitment and training costs and possible short-term productivity loss.',
          },
        ],
        commonMistakes: [
          'Confusing a job description (the job) with a person specification (the person).',
          'Saying Herzberg’s hygiene factors motivate employees; they only prevent dissatisfaction.',
          'Assuming higher pay always increases motivation; non-financial factors matter too.',
        ],
        examTips: [
          'Match motivation methods to the type of work: piece rates suit repetitive production, while job enrichment suits skilled professional roles.',
          'Evaluate recruitment methods by cost, time, quality of candidates and cultural fit.',
        ],
      },
      questions: [
        mcq('easy', 'Which document lists the duties, responsibilities and working conditions of a job?', ['Person specification', 'Job description', 'CV', 'Application form'], 1, 'A job description describes the role itself; a person specification describes the ideal candidate.'),
        short('medium', 'Explain one advantage and one disadvantage of recruiting internally.', 'Advantage: it is cheaper and quicker because the business already knows the candidates and can use existing induction processes. Disadvantage: it limits the pool of candidates and brings no fresh ideas or external experience.', [
          ['Advantage: cheaper, quicker or known candidate', ['cheaper', 'quicker', 'already know', 'known', 'morale']],
          ['Disadvantage: limited ideas or no fresh talent', ['limited', 'no fresh', 'fewer candidates', 'no new ideas', 'external experience']],
        ]),
      ],
    }),
  ],
};
