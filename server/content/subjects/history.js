import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'history',
  name: 'History',
  icon: 'Landmark',
  color: '#7A4E3A',
  tagline: 'Evidence, causation and change',
  description:
    'Interrogate sources, weigh interpretations and explain why events happened the way they did — with evidence, precision and judgement.',
  topics: [
    topic({
      slug: 'source-skills-and-historical-inquiry',
      title: 'Source Skills & Historical Inquiry',
      summary: 'Evaluate sources for provenance, purpose, reliability and usefulness, and construct evidence-based arguments.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Historians build interpretations from evidence, not opinion. Source questions test whether you can use a source’s content, provenance and purpose to judge what it reveals and what it leaves out.',
          'Usefulness depends on the question being asked. A propaganda poster may be unreliable as a factual account of life, yet extremely useful as evidence of how a government wanted people to think.',
        ],
        keyPoints: [
          'Provenance includes the author, date, place, audience and type of source.',
          'Reliability is about trustworthiness; usefulness is about how well a source helps answer a specific question.',
          'Compare sources by content, emphasis and provenance, not just by whether they agree.',
          'A strong conclusion reaches a substantiated judgement and acknowledges counter-evidence.',
        ],
        definitions: [
          { term: 'Primary source', meaning: 'Evidence created at the time of the events being studied, such as letters, diaries, photographs or official records.' },
          { term: 'Secondary source', meaning: 'An account written later by someone who did not experience the events directly, such as a textbook or historian’s monograph.' },
          { term: 'Bias', meaning: 'A slant or preference that influences how information is selected or presented.' },
        ],
        formulas: [
          { name: 'Source evaluation', latex: '\\text{Content} + \\text{Provenance} + \\text{Purpose} + \\text{Context} \\rightarrow \\text{Judgement}', note: 'Always return to the specific question.' },
          { name: 'PEEL paragraph', latex: '\\text{Point} \\rightarrow \\text{Evidence} \\rightarrow \\text{Explanation} \\rightarrow \\text{Link}', note: 'Keeps paragraphs analytical rather than descriptive.' },
        ],
        workedExamples: [
          {
            title: 'Evaluating usefulness',
            problem: 'A British government poster from 1915 encourages women to work in munitions factories. How useful is this source for an enquiry into women’s experiences in the First World War?',
            steps: [
              'Content: the poster shows the government actively encouraging women into war work, suggesting changing attitudes.',
              'Provenance and purpose: it is official propaganda designed to recruit women, so it shows the intended message rather than the reality of pay and conditions.',
              'Usefulness: very useful for studying government policy and persuasion, but limited for judging women’s actual experiences without diaries, wages data or factory records.',
            ],
            answer: 'Useful for government aims and propaganda, but limited as evidence of women’s real working conditions.',
          },
        ],
        commonMistakes: [
          'Saying a source is useless because it is biased; biased sources can be highly useful for studying attitudes.',
          'Ignoring provenance and writing only about what the source says.',
          'Retelling the source instead of answering the enquiry question.',
        ],
        examTips: [
          'Always name the enquiry question in your answer and judge the source against it.',
          'Use precise contextual knowledge to test whether a source’s claims are plausible.',
        ],
      },
      questions: [
        mcq('easy', 'Which of the following is the best definition of a primary source?', ['A textbook written in 2020 about the Cold War', 'A diary written by a soldier in 1916', 'A documentary made in 2010 using interviews', 'An encyclopedia entry about the Second World War'], 1, 'A primary source comes from the time of the events, such as a soldier’s diary written in 1916.'),
        short('medium', 'Explain why a biased source can still be useful to a historian.', 'A biased source reveals the attitudes, values and intentions of its creator, which is valuable for studying propaganda, public opinion or political aims. Its bias must be identified and checked against other evidence before its factual claims are accepted.', [
          ['Reveals attitudes, intentions or propaganda', ['attitude', 'intention', 'propaganda', 'opinion', 'aim']],
          ['Must be checked or corroborated with other evidence', ['check', 'corroborat', 'other evidence', 'compare']],
        ]),
      ],
    }),
    topic({
      slug: 'first-world-war-and-its-aftermath',
      title: 'The First World War & Its Aftermath',
      summary: 'Explain the causes, course and consequences of the First World War and evaluate the Treaty of Versailles.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The First World War (1914–1918) resulted from long-term tensions — militarism, alliances, imperialism and nationalism — combined with short-term triggers in the Balkans, culminating in the assassination of Archduke Franz Ferdinand at Sarajevo.',
          'The Treaty of Versailles (1919) imposed territorial losses, military restrictions and reparations on Germany. Its terms were shaped by the differing aims of Britain, France and the United States, and its consequences haunted European politics for two decades.',
        ],
        keyPoints: [
          'The alliance system divided Europe into the Triple Alliance and the Triple Entente, turning a local crisis into a continental war.',
          'Trench warfare on the Western Front produced enormous casualties and a war of attrition.',
          'The Treaty of Versailles included the War Guilt Clause (Article 231), reparations, loss of territory and limits on the German military.',
          'The League of Nations was created to preserve peace but lacked the United States and had no effective enforcement power.',
        ],
        definitions: [
          { term: 'Militarism', meaning: 'The belief that a country should maintain strong armed forces and be prepared to use them aggressively.' },
          { term: 'Total war', meaning: 'A war in which all of a nation’s resources, including civilians and industry, are mobilised towards the war effort.' },
          { term: 'Reparations', meaning: 'Payments imposed on a defeated country to compensate for war damage.' },
        ],
        formulas: [
          { name: 'Causes of war', latex: '\\text{Long-term tensions} + \\text{short-term trigger} + \\text{failures of diplomacy} \\rightarrow \\text{war}', note: 'Use this framework to organise causation essays.' },
          { name: 'Treaty assessment', latex: '\\text{Terms} \\rightarrow \\text{German reaction} \\rightarrow \\text{long-term consequences}', note: 'Judge whether the treaty was fair, workable and likely to keep peace.' },
        ],
        workedExamples: [
          {
            title: 'Evaluating the Treaty of Versailles',
            problem: '“The Treaty of Versailles was too harsh on Germany.” How far do you agree? Give one reason for and one reason against.',
            steps: [
              'For: the War Guilt Clause and £6.6 billion reparations humiliated Germany and damaged its economy, creating resentment.',
              'Against: compared with the Treaty of Brest-Litovsk imposed by Germany on Russia in 1918, the terms were less severe, and Germany remained a unified industrial power.',
              'Judgement: the treaty was harsh enough to provoke resentment but not harsh enough to permanently weaken Germany, making it politically unstable and difficult to enforce.',
            ],
            answer: 'The treaty was both harsh in its symbolism and limited in its enforcement, creating resentment without lasting security.',
          },
        ],
        commonMistakes: [
          'Listing causes without explaining how they connected to the outbreak of war.',
          'Treating the Treaty of Versailles as solely punitive and ignoring the differing aims of the Big Three.',
          'Assuming the League of Nations failed immediately; it had some early successes before the 1930s.',
        ],
        examTips: [
          'For causation essays, prioritise factors and explain links between them rather than listing.',
          'When evaluating the treaty, use precise terms and figures as evidence.',
        ],
      },
      questions: [
        mcq('easy', 'Which event triggered the immediate outbreak of the First World War in 1914?', ['The sinking of the Lusitania', 'The assassination of Archduke Franz Ferdinand', 'The German invasion of Poland', 'The Treaty of Versailles'], 1, 'The assassination of Archduke Franz Ferdinand in Sarajevo on 28 June 1914 set off the July Crisis that led to war.'),
        structured('medium', 'Explain two ways in which the Treaty of Versailles weakened Germany.', 'The War Guilt Clause forced Germany to accept responsibility for the war and pay reparations of £6.6 billion, which damaged the economy and caused resentment. The treaty also reduced the German army to 100 000 men, demilitarised the Rhineland and removed territory, weakening Germany militarily and economically.', [
          ['War Guilt Clause or reparations', ['war guilt', 'article 231', 'reparation', '6.6', 'compensation']],
          ['Military restrictions or territorial losses', ['army', '100,000', '100 000', 'rhineland', 'territory', 'demilitar']],
        ]),
      ],
    }),
    topic({
      slug: 'the-rise-of-dictatorships',
      title: 'The Rise of Dictatorships',
      summary: 'Explain how dictatorships emerged in the 1920s and 1930s, with particular focus on Nazi Germany and Fascist Italy.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The interwar period saw the rise of authoritarian regimes in Europe. In Germany, the Great Depression, the weakness of the Weimar Republic, resentment of the Treaty of Versailles and the appeal of Nazi propaganda combined to bring Hitler to power in 1933.',
          'Dictators consolidated power through emergency decrees, control of the media, secret police and the suppression of opposition. Similar patterns appeared in Mussolini’s Italy and Stalin’s Soviet Union, though their ideologies and methods differed.',
        ],
        keyPoints: [
          'The Wall Street Crash of 1929 deepened German unemployment and undermined faith in the Weimar government.',
          'Hitler became Chancellor in January 1933 and used the Reichstag Fire Decree and the Enabling Act to establish a legal dictatorship.',
          'Propaganda, rallies, youth organisations and censorship helped the Nazi regime cultivate loyalty and conformity.',
          'Appeasement by Britain and France failed to stop territorial expansion in the 1930s.',
        ],
        definitions: [
          { term: 'Dictatorship', meaning: 'A form of government in which one person or a small group holds absolute power, often without free elections.' },
          { term: 'Propaganda', meaning: 'Information, often biased or misleading, used to promote a political cause or point of view.' },
          { term: 'Enabling Act', meaning: 'The 1933 law that allowed Hitler’s government to make laws without the Reichstag for four years.' },
        ],
        formulas: [
          { name: 'Path to dictatorship', latex: '\\text{Economic crisis} + \\text{political instability} + \\text{popular appeal} + \\text{use of emergency powers} \\rightarrow \\text{dictatorship}', note: 'Apply each element to a specific case.' },
          { name: 'Consolidation of power', latex: '\\text{Decrees} \\rightarrow \\text{suppress opposition} \\rightarrow \\text{control media} \\rightarrow \\text{cult of personality}', note: 'Legal and violent methods worked together.' },
        ],
        workedExamples: [
          {
            title: 'Explaining Nazi electoral success',
            problem: 'Explain why the Nazi Party’s support grew between 1929 and 1932.',
            steps: [
              'The Great Depression caused mass unemployment and poverty, making extremist parties more attractive.',
              'The Weimar government appeared unable to solve the crisis, and coalition governments collapsed repeatedly.',
              'Nazi propaganda promised jobs, national renewal and a scapegoat, while the SA provided visible order and protection.',
              'Hitler’s leadership and oratory gave the party a single, clear message that contrasted with divided opponents.',
            ],
            answer: 'Economic collapse, Weimar weakness, effective propaganda and strong leadership all contributed to Nazi growth.',
          },
        ],
        commonMistakes: [
          'Saying Hitler was elected president; he was appointed Chancellor in 1933 and later combined the roles.',
          'Explaining the Nazi rise using only one factor; examiners reward explained connections between factors.',
          'Treating all dictatorships as identical; compare ideology, methods and support bases.',
        ],
        examTips: [
          'Use precise dates and statistics, such as unemployment reaching about six million in Germany by early 1932.',
          'For “explain why” questions, write a clear chain of causation for each factor.',
        ],
      },
      questions: [
        mcq('easy', 'In which year did Hitler become Chancellor of Germany?', ['1929', '1932', '1933', '1939'], 2, 'Hitler was appointed Chancellor on 30 January 1933.'),
        structured('medium', 'Explain how the Reichstag Fire of February 1933 helped Hitler consolidate power.', 'The Nazis blamed the fire on communists and used it to justify the Reichstag Fire Decree, which suspended civil liberties and allowed mass arrests of political opponents. This reduced opposition before the March 1933 election and helped the Nazis win enough seats to pass the Enabling Act, allowing Hitler to make laws without parliament.', [
          ['Blamed communists or used as pretext', ['communist', 'blame', 'pretext']],
          ['Reichstag Fire Decree suspended civil liberties/arrested opponents', ['decree', 'civil liberties', 'arrest', 'opponents', 'emergency']],
          ['Helped pass Enabling Act / rule without parliament', ['enabling act', 'without parliament', 'laws without', 'dictatorship']],
        ]),
      ],
    }),
    topic({
      slug: 'the-second-world-war',
      title: 'The Second World War',
      summary: 'Explain the causes, key turning points and human consequences of the Second World War, including the Holocaust.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The Second World War (1939–1945) grew out of the failures of the post-war settlement, the global depression, the aggression of expansionist regimes and the collapse of appeasement. It became the deadliest conflict in history.',
          'Key turning points included the Battle of Britain, Operation Barbarossa, Pearl Harbor, Stalingrad, El Alamein and D-Day. The war ended in Europe in May 1945 and in the Pacific in August 1945 after the atomic bombings of Hiroshima and Nagasaki.',
        ],
        keyPoints: [
          'Appeasement ended after Germany invaded Poland in September 1939, prompting Britain and France to declare war.',
          'Operation Barbarossa (1941) opened the Eastern Front and ultimately drained German resources.',
          'The Holocaust was the systematic, state-sponsored persecution and murder of six million Jews and millions of others by the Nazi regime.',
          'The war accelerated decolonisation, the creation of the United Nations and the emergence of the United States and Soviet Union as superpowers.',
        ],
        definitions: [
          { term: 'Appeasement', meaning: 'The policy of making concessions to an aggressive power in order to avoid war, associated with Britain and France in the 1930s.' },
          { term: 'Blitzkrieg', meaning: '“Lightning war”: a fast, coordinated attack using tanks, aircraft and infantry to break through enemy lines.' },
          { term: 'Genocide', meaning: 'The deliberate killing of a large group of people, especially those of a particular nation or ethnic group.' },
        ],
        formulas: [
          { name: 'Turning point test', latex: '\\text{Military shift} + \\text{resource impact} + \\text{morale impact} \\rightarrow \\text{turning point}', note: 'Explain why a battle changed the direction of the war.' },
          { name: 'Causes of war', latex: '\\text{Treaty grievances} + \\text{economic crisis} + \\text{expansionism} + \\text{failed appeasement}', note: 'Link long-term and short-term causes.' },
        ],
        workedExamples: [
          {
            title: 'Why was Stalingrad a turning point?',
            problem: 'Explain why the Battle of Stalingrad (1942–1943) is regarded as a turning point on the Eastern Front.',
            steps: [
              'German forces failed to capture the city and suffered huge casualties, with an entire army surrounded and captured.',
              'The defeat ended Germany’s ability to mount a major offensive in the east and forced a retreat.',
              'It boosted Soviet morale and demonstrated the scale of Soviet resistance, while weakening German resources for other fronts.',
            ],
            answer: 'Stalingrad ended German offensive capability in the east, shifted the initiative to the Soviets and cost Germany irreplaceable troops and equipment.',
          },
        ],
        commonMistakes: [
          'Treating the war as purely a European conflict; it was global, with major campaigns in North Africa, Asia and the Pacific.',
          'Describing the Holocaust without acknowledging its systematic, ideological and bureaucratic nature.',
          'Giving a narrative of battles without explaining significance or causation.',
        ],
        examTips: [
          'When explaining significance, refer to short-term and long-term effects.',
          'Use precise dates and figures, and be sensitive and accurate when writing about genocide.',
        ],
      },
      questions: [
        mcq('easy', 'Which event marked the beginning of the Second World War in Europe?', ['The invasion of Poland in 1939', 'The attack on Pearl Harbor in 1941', 'The Munich Agreement in 1938', 'Operation Barbarossa in 1941'], 0, 'Germany invaded Poland on 1 September 1939, and Britain and France declared war on 3 September.'),
        short('medium', 'Explain why the policy of appeasement failed to prevent war.', 'Appeasement assumed that concessions would satisfy Hitler’s territorial ambitions, but each demand was followed by further expansion — the remilitarisation of the Rhineland, the annexation of Austria and the invasion of Czechoslovakia. It also encouraged Hitler to believe that Britain and France would not fight, and it abandoned smaller states without their consent.', [
          ['Hitler continued expansion after concessions', ['hitler', 'continued', 'expansion', 'czechoslovakia', 'demand']],
          ['Encouraged belief Britain/France would not fight', ['encouraged', 'weak', 'would not fight', 'bluff', 'trust']],
        ]),
      ],
    }),
    topic({
      slug: 'the-cold-war',
      title: 'The Cold War',
      summary: 'Explain the origins, crises and ending of the Cold War, and assess its impact on Africa and the wider world.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The Cold War was a prolonged geopolitical rivalry between the United States and its allies and the Soviet Union and its allies after 1945. It was fought through ideology, propaganda, alliances, espionage, arms races and proxy wars rather than direct conflict between the superpowers.',
          'Key crises included the Berlin Blockade, the Korean War, the Cuban Missile Crisis and the Vietnam War. The Cold War ended with the reforms of Gorbachev, the fall of the Berlin Wall in 1989 and the dissolution of the Soviet Union in 1991.',
        ],
        keyPoints: [
          'Ideological differences — capitalism versus communism — and mutual distrust lay at the heart of the conflict.',
          'The Truman Doctrine and Marshall Plan aimed to contain communism in Europe.',
          'The Cuban Missile Crisis (1962) brought the world close to nuclear war and led to a period of détente.',
          'Glasnost, perestroika and the arms race’s economic burden contributed to the Soviet collapse.',
        ],
        definitions: [
          { term: 'Containment', meaning: 'The United States’ policy of preventing the spread of communism beyond its existing borders.' },
          { term: 'Proxy war', meaning: 'A conflict in which superpowers support opposing sides without fighting each other directly.' },
          { term: 'Détente', meaning: 'A period of reduced tension between the superpowers, especially in the 1970s.' },
        ],
        formulas: [
          { name: 'Cold War escalation', latex: '\\text{Ideological rivalry} + \\text{security fears} + \\text{alliances} + \\text{crises} \\rightarrow \\text{proxy conflict}', note: 'Use to organise causation.' },
          { name: 'Crisis analysis', latex: '\\text{Causes} \\rightarrow \\text{actions} \\rightarrow \\text{risk} \\rightarrow \\text{outcome}', note: 'Especially useful for Cuba and Berlin.' },
        ],
        workedExamples: [
          {
            title: 'Assessing the Cuban Missile Crisis',
            problem: 'Explain how the Cuban Missile Crisis changed relations between the superpowers.',
            steps: [
              'The discovery of Soviet missiles in Cuba led to a US naval blockade and intense negotiations.',
              'The crisis raised the risk of nuclear war, prompting the installation of a direct hotline and later arms-control agreements.',
              'Both sides claimed success, but the experience encouraged a period of détente and greater caution in direct confrontation.',
            ],
            answer: 'The crisis increased fear of nuclear war but also produced a hotline, arms-control progress and a cautious détente.',
          },
        ],
        commonMistakes: [
          'Saying the Cold War involved direct fighting between US and Soviet forces; it was mainly proxy conflict.',
          'Treating the Marshall Plan as purely charitable; it also served US economic and political interests.',
          'Giving a single cause for the end of the Cold War instead of weighing economic, political and leadership factors.',
        ],
        examTips: [
          'Use specific crisis names, dates and leaders to support your points.',
          'For “who was to blame” questions, examine both superpowers’ actions and fears.',
        ],
      },
      questions: [
        mcq('easy', 'What was the main aim of the Marshall Plan?', ['To rebuild Europe economically and limit the spread of communism', 'To establish a military alliance against the Soviet Union', 'To divide Germany into two separate states', 'To create the United Nations'], 0, 'The Marshall Plan provided economic aid to rebuild Western European economies, which also reduced the appeal of communism.'),
        structured('medium', 'Explain why the Berlin Blockade (1948–1949) increased tensions between the USA and the USSR.', 'The Soviet Union blocked all land routes to West Berlin in an attempt to force the Western Allies out of the city. The USA and Britain responded with the Berlin Airlift, flying supplies in for almost a year. The blockade failed and led to the division of Germany into two states and the formation of NATO, deepening the division of Europe.', [
          ['Soviet Union blocked land routes to West Berlin', ['blockade', 'blocked', 'west berlin']],
          ['Western Allies responded with Berlin Airlift', ['airlift', 'flew', 'supplies']],
          ['Led to division of Germany or NATO', ['nato', 'division', 'two states', 'federal republic', 'gdr']],
        ]),
      ],
    }),
    topic({
      slug: 'decolonisation-and-african-independence',
      title: 'Decolonisation & African Independence',
      summary: 'Explain the causes and consequences of decolonisation in Africa, with case studies of Ghana, Kenya and the Congo.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'After 1945, European empires in Africa came under growing pressure. Nationalist movements, the impact of the Second World War, the weakening of European powers, Cold War competition and the United Nations’ support for self-determination all contributed to decolonisation.',
          'Independence brought hope and new challenges. New states inherited colonial borders and economies, and many faced political instability, military coups and the difficult task of nation-building.',
        ],
        keyPoints: [
          'Ghana became the first sub-Saharan African colony to gain independence from Britain, in 1957, under Kwame Nkrumah.',
          'Kenya’s independence in 1963 followed the violent Mau Mau uprising and years of constitutional negotiation.',
          'The Congo gained independence from Belgium in 1960 but quickly descended into crisis and foreign intervention.',
          'Pan-Africanism and the Organisation of African Unity (founded 1963) promoted solidarity and cooperation.',
        ],
        definitions: [
          { term: 'Decolonisation', meaning: 'The process by which colonies gained political independence from colonial powers.' },
          { term: 'Nationalism', meaning: 'A sense of identity and loyalty to one’s nation, often expressed as a demand for self-rule.' },
          { term: 'Pan-Africanism', meaning: 'A movement promoting solidarity and cooperation among African peoples and nations.' },
        ],
        formulas: [
          { name: 'Drivers of independence', latex: '\\text{Nationalism} + \\text{weakened colonial powers} + \\text{international pressure} + \\text{Cold War} \\rightarrow \\text{independence}', note: 'Weigh their relative importance in a specific case.' },
          { name: 'Consequences', latex: '\\text{Political} + \\text{economic} + \\text{social} + \\text{international}', note: 'Assess both achievements and challenges.' },
        ],
        workedExamples: [
          {
            title: 'Why did Ghana become independent in 1957?',
            problem: 'Explain two factors that led to Ghana’s independence from Britain in 1957.',
            steps: [
              'Nationalist pressure: Nkrumah’s Convention People’s Party mobilised strikes, boycotts and mass support, making continued colonial rule difficult.',
              'International context: the Second World War weakened Britain economically, the UN Charter supported self-determination, and newly independent Asian states encouraged African nationalism.',
              'Britain also recognised that continued rule was costly and that a stable independent Ghana might remain within the Commonwealth.',
            ],
            answer: 'Mass nationalism under Nkrumah combined with Britain’s weakened post-war position and international pressure to bring independence.',
          },
        ],
        commonMistakes: [
          'Treating decolonisation as a single event rather than a process with different paths in each colony.',
          'Assuming independence immediately solved colonial problems; inherited borders and economies created lasting challenges.',
          'Ignoring the role of African agency and resistance in ending colonial rule.',
        ],
        examTips: [
          'Use named leaders, dates and specific events for each case study.',
          'When assessing consequences, distinguish short-term celebrations from long-term political and economic outcomes.',
        ],
      },
      questions: [
        mcq('easy', 'Which country became the first sub-Saharan African colony to gain independence from Britain, in 1957?', ['Kenya', 'Nigeria', 'Ghana', 'South Africa'], 2, 'Ghana gained independence on 6 March 1957 under Kwame Nkrumah.'),
        short('medium', 'Explain one political challenge faced by newly independent African states.', 'New states inherited colonial borders that grouped different ethnic and linguistic communities together, which made national unity difficult and sometimes led to ethnic tension or conflict. They also had to build new political institutions quickly.', [
          ['Inherited colonial borders or ethnic diversity', ['borders', 'ethnic', 'divided', 'different groups']],
          ['Difficulty building unity or institutions', ['unity', 'nation-building', 'institutions', 'conflict', 'tension']],
        ]),
      ],
    }),
  ],
};
