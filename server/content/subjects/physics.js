import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'physics',
  name: 'Physics',
  icon: 'Atom',
  color: '#355C7D',
  tagline: 'Forces, fields, waves and circuits',
  description:
    'Understand the laws that govern motion, energy, waves and electricity, and apply them confidently to unfamiliar situations.',
  topics: [
    topic({
      slug: 'motion-and-forces',
      title: 'Motion & Forces',
      summary: 'Describe motion using graphs and equations, and apply Newton’s laws, momentum and moments to solve problems.',
      estMinutes: 45,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Motion can be described by distance, speed, velocity and acceleration. A velocity–time graph gives acceleration from its gradient and displacement from the area under it.',
          'Forces change motion. Newton’s second law links resultant force, mass and acceleration, while momentum is conserved in collisions and explosions when no external resultant force acts.',
        ],
        keyPoints: [
          'Velocity is speed in a given direction; acceleration is the rate of change of velocity.',
          'Newton’s first law: an object remains at rest or moves at constant velocity unless acted on by a resultant force.',
          'Newton’s second law: resultant force = mass × acceleration.',
          'For moments in equilibrium, sum of clockwise moments about a pivot equals sum of anticlockwise moments.',
        ],
        definitions: [
          { term: 'Acceleration', meaning: 'The rate of change of velocity, measured in m/s².' },
          { term: 'Resultant force', meaning: 'The single force that has the same effect as all the forces acting on an object combined.' },
          { term: 'Momentum', meaning: R`The product of mass and velocity, $p = mv$, measured in kg m/s.` },
        ],
        formulas: [
          { name: 'Equations of uniformly accelerated motion', latex: 'v = u + at, \\quad s = ut + \\tfrac{1}{2}at^2, \\quad v^2 = u^2 + 2as', note: 'Use only when acceleration is constant.' },
          { name: 'Newton’s second law and momentum', latex: 'F = ma = \\frac{\\Delta p}{\\Delta t}', note: 'Resultant force equals rate of change of momentum.' },
          { name: 'Moments', latex: '\\text{Moment} = F \\times d_{\\perp}', note: '$d_{\\perp}$ is the perpendicular distance from the pivot to the line of action.' },
        ],
        workedExamples: [
          {
            title: 'Using the equations of motion',
            problem: 'A car accelerates uniformly from 8.0 m/s to 20.0 m/s in 6.0 s. Calculate its acceleration and the distance travelled.',
            steps: [
              'Acceleration $a = \\frac{v - u}{t} = \\frac{20.0 - 8.0}{6.0} = 2.0\\text{ m/s}^2$.',
              'Distance $s = ut + \\frac{1}{2}at^2 = (8.0)(6.0) + \\frac{1}{2}(2.0)(6.0)^2$.',
              '$s = 48 + 36 = 84\\text{ m}$.',
            ],
            answer: R`$a = 2.0\text{ m/s}^2$, $s = 84\text{ m}$`,
          },
          {
            title: 'Conservation of momentum',
            problem: 'A 2.0 kg trolley moving at 3.0 m/s collides and sticks to a stationary 1.0 kg trolley. Find their common velocity after the collision.',
            steps: [
              'Total momentum before $= m_1u_1 + m_2u_2 = (2.0)(3.0) + (1.0)(0) = 6.0\\text{ kg m/s}$.',
              'Total mass after $= 2.0 + 1.0 = 3.0\\text{ kg}$.',
              'By conservation of momentum: $3.0v = 6.0$, so $v = 2.0\\text{ m/s}$.',
            ],
            answer: R`$2.0\text{ m/s}$ in the original direction of motion`,
          },
        ],
        commonMistakes: [
          'Using speed instead of velocity when direction matters.',
          'Forgetting to convert units such as km/h to m/s or grams to kilograms.',
          'Measuring the moment arm along the force instead of perpendicular to it.',
        ],
        examTips: [
          'Sketch the motion graph and mark the area or gradient you need before calculating.',
          'For momentum questions, state clearly which direction is positive.',
        ],
      },
      questions: [
        mcq('easy', 'What does the gradient of a velocity–time graph represent?', ['Distance travelled', 'Acceleration', 'Momentum', 'Resultant force'], 1, 'The gradient of a velocity–time graph is the change in velocity divided by time, which is acceleration.'),
        short('medium', 'A force of 12 N acts on a 3.0 kg mass on a frictionless surface. Calculate the acceleration and the distance travelled from rest in 4.0 s.', 'a = F/m = 12/3.0 = 4.0 m/s². Using s = ut + ½at² with u = 0: s = 0.5 × 4.0 × 4.0² = 32 m.', [
          ['Uses a = F/m to get 4.0 m/s²', ['4.0', '4 m/s']],
          ['Uses s = ½at²', ['½at', '0.5', '1/2']],
          ['Finds distance 32 m', ['32']],
        ]),
      ],
    }),
    topic({
      slug: 'energy-work-and-thermal-physics',
      title: 'Energy, Work & Thermal Physics',
      summary: 'Apply conservation of energy, work, power and specific heat capacity, and explain conduction, convection and radiation.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Energy is conserved: it can be transferred between stores but cannot be created or destroyed. Work is done when a force moves an object through a distance, and power is the rate of energy transfer.',
          'Thermal physics explains how heat moves by conduction, convection and radiation. Specific heat capacity and latent heat quantify the energy needed to change temperature or state.',
        ],
        keyPoints: [
          'Gravitational potential energy depends on mass, gravitational field strength and height.',
          'Kinetic energy depends on mass and the square of speed.',
          'Efficiency = useful output energy ÷ total input energy × 100%.',
          'During a change of state, temperature stays constant even though energy is being supplied; this is latent heat.',
        ],
        definitions: [
          { term: 'Work done', meaning: 'The energy transferred when a force moves an object through a distance in the direction of the force.' },
          { term: 'Specific heat capacity', meaning: 'The energy needed to raise the temperature of 1 kg of a substance by 1 °C.' },
          { term: 'Latent heat', meaning: 'The energy required to change the state of 1 kg of a substance without changing its temperature.' },
        ],
        formulas: [
          { name: 'Work, GPE and KE', latex: 'W = Fd, \\quad \\Delta GPE = mg\\Delta h, \\quad KE = \\tfrac{1}{2}mv^2', note: 'Use $g = 9.8\\text{ N/kg}$ unless told otherwise.' },
          { name: 'Power and efficiency', latex: 'P = \\frac{E}{t}, \\qquad \\text{efficiency} = \\frac{\\text{useful energy out}}{\\text{total energy in}} \\times 100\\%', note: 'Efficiency has no unit when expressed as a percentage.' },
          { name: 'Specific heat capacity', latex: 'E = mc\\Delta\\theta', note: 'Energy in joules, mass in kg, temperature change in °C.' },
        ],
        workedExamples: [
          {
            title: 'Energy conservation for a falling object',
            problem: 'A 0.50 kg ball is dropped from a height of 20 m. Ignoring air resistance, calculate its speed just before it hits the ground.',
            steps: [
              'Loss in GPE $= mgh = (0.50)(9.8)(20) = 98\\text{ J}$.',
              'This is transferred to kinetic energy: $\\frac{1}{2}mv^2 = 98$.',
              'So $v^2 = \\frac{2 \\times 98}{0.50} = 392$ and $v = \\sqrt{392} \\approx 19.8\\text{ m/s}$.',
            ],
            answer: R`Approximately $19.8\text{ m/s}$`,
          },
        ],
        commonMistakes: [
          'Forgetting to square the speed in kinetic energy.',
          'Using temperature change in kelvin incorrectly in $E = mc\\Delta\\theta$ — a change of 1 K equals a change of 1 °C, so the numerical value is the same.',
          'Saying energy is “used up” — energy is transferred to less useful stores.',
        ],
        examTips: [
          'In efficiency questions, always identify the useful energy output and the total input energy before dividing.',
          'Describe convection using density changes: heated fluid expands, becomes less dense and rises; cooler, denser fluid sinks.',
        ],
      },
      questions: [
        mcq('easy', 'Which quantity is equal to the rate of doing work?', ['Force', 'Power', 'Momentum', 'Pressure'], 1, 'Power is the rate of energy transfer or doing work, measured in watts (joules per second).'),
        short('medium', 'How much energy is needed to heat 2.0 kg of water from 20 °C to 70 °C? (Specific heat capacity of water = 4200 J/kg °C)', 'E = mcΔθ = 2.0 × 4200 × (70 − 20) = 2.0 × 4200 × 50 = 420 000 J = 4.2 × 10⁵ J.', [
          ['Uses E = mcΔθ', ['mc', '4200']],
          ['Uses temperature change 50 °C', ['50']],
          ['Calculates 420 000 J or 4.2 × 10⁵ J', ['420000', '420 000', '4.2 × 10', '4.2 x 10', '420 kj']],
        ]),
      ],
    }),
    topic({
      slug: 'waves-and-sound',
      title: 'Waves & Sound',
      summary: 'Describe wave properties, use the wave equation and explain reflection, refraction, diffraction and sound.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Waves transfer energy without transferring matter. Transverse waves oscillate perpendicular to the direction of travel, while longitudinal waves oscillate parallel to it.',
          'All waves obey the wave equation. When waves pass from one medium to another, their speed and wavelength can change, causing refraction; diffraction is the spreading of waves around obstacles or through gaps.',
        ],
        keyPoints: [
          'Amplitude is the maximum displacement from equilibrium; wavelength is the distance between consecutive crests.',
          'Frequency is the number of complete waves passing a point per second, measured in hertz.',
          'Sound waves are longitudinal and require a medium; light waves are transverse and can travel through a vacuum.',
          'Refraction occurs because wave speed changes between media, while frequency stays constant.',
        ],
        definitions: [
          { term: 'Wavelength', meaning: 'The distance between two consecutive points in phase on a wave, such as crest to crest.' },
          { term: 'Frequency', meaning: 'The number of complete oscillations per second, measured in hertz (Hz).' },
          { term: 'Diffraction', meaning: 'The spreading of waves when they pass through a gap or around an obstacle.' },
        ],
        formulas: [
          { name: 'Wave equation', latex: 'v = f\\lambda', note: '$v$ is wave speed in m/s, $f$ frequency in Hz, $\\lambda$ wavelength in m.' },
          { name: 'Period', latex: 'T = \\frac{1}{f}', note: 'The time for one complete oscillation, in seconds.' },
        ],
        workedExamples: [
          {
            title: 'Using the wave equation',
            problem: 'A sound wave has a frequency of 440 Hz and a wavelength of 0.75 m. Calculate its speed and period.',
            steps: [
              'Speed $v = f\\lambda = 440 \\times 0.75 = 330\\text{ m/s}$.',
              'Period $T = \\frac{1}{f} = \\frac{1}{440} \\approx 2.27 \\times 10^{-3}\\text{ s}$.',
            ],
            answer: R`$v = 330\text{ m/s}$, $T \approx 2.3 \times 10^{-3}\text{ s}$`,
          },
        ],
        commonMistakes: [
          'Mixing centimetres and metres in the wave equation.',
          'Thinking frequency changes during refraction; it is the speed and wavelength that change.',
          'Describing sound as a transverse wave.',
        ],
        examTips: [
          'For refraction diagrams, always draw the normal and state whether the wave speeds up or slows down.',
          'Remember that diffraction is most noticeable when the gap is similar in size to the wavelength.',
        ],
      },
      questions: [
        mcq('easy', 'Which type of wave is sound?', ['Transverse', 'Longitudinal', 'Electromagnetic', 'Stationary'], 1, 'Sound waves are longitudinal: particles oscillate parallel to the direction of wave travel.'),
        short('medium', 'A wave has a frequency of 50 Hz and a wavelength of 4.0 m. Calculate its speed and the time for one complete oscillation.', 'v = fλ = 50 × 4.0 = 200 m/s. Period T = 1/f = 1/50 = 0.020 s.', [
          ['Uses v = fλ', ['fλ', '50 × 4', '50 x 4']],
          ['Speed 200 m/s', ['200']],
          ['Period 0.02 s', ['0.02', '0.020']],
        ]),
      ],
    }),
    topic({
      slug: 'light-and-optics',
      title: 'Light & Optics',
      summary: 'Use ray diagrams and the laws of reflection and refraction, and explain lenses, dispersion and colour.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Light travels in straight lines in a uniform medium. At a boundary it can be reflected, refracted or absorbed. The law of reflection states that the angle of incidence equals the angle of reflection.',
          'Refraction occurs when light changes speed as it enters a different medium. Lenses form images by refracting light, and white light can be dispersed into a spectrum because different colours refract by different amounts.',
        ],
        keyPoints: [
          'Angles in optics are always measured between the ray and the normal.',
          'Light travelling from a denser to a less dense medium bends away from the normal; the reverse bends towards the normal.',
          'Total internal reflection occurs when the angle of incidence exceeds the critical angle.',
          'A convex lens converges light and can form real or virtual images; a concave lens diverges light.',
        ],
        definitions: [
          { term: 'Refraction', meaning: 'The change in direction of a wave as it passes from one medium to another because its speed changes.' },
          { term: 'Critical angle', meaning: 'The angle of incidence for which the angle of refraction is 90°.' },
          { term: 'Real image', meaning: 'An image formed where light rays actually meet; it can be projected onto a screen.' },
        ],
        formulas: [
          { name: 'Snell’s law', latex: 'n = \\frac{\\sin i}{\\sin r}', note: 'For light passing from a vacuum or air into a medium.' },
          { name: 'Critical angle', latex: '\\sin c = \\frac{1}{n}', note: 'Only defined when $n > 1$.' },
          { name: 'Magnification', latex: 'm = \\frac{\\text{image height}}{\\text{object height}}', note: 'Also equals image distance ÷ object distance for a lens.' },
        ],
        workedExamples: [
          {
            title: 'Finding the critical angle',
            problem: 'The refractive index of glass is 1.50. Calculate the critical angle for a glass–air boundary.',
            steps: [
              'Use $\\sin c = \\frac{1}{n} = \\frac{1}{1.50} = 0.667$.',
              '$c = \\sin^{-1}(0.667) \\approx 41.8^\\circ$.',
            ],
            answer: R`$c \approx 41.8^\circ$`,
          },
        ],
        commonMistakes: [
          'Measuring angles from the boundary instead of the normal.',
          'Using $\\sin c = n$ instead of $\\sin c = 1/n$.',
          'Thinking total internal reflection can happen when light travels from air into glass.',
        ],
        examTips: [
          'Always draw the normal as a dashed line and label angles clearly.',
          'For lens ray diagrams, use two rays from the top of the object: one parallel to the principal axis and one through the centre of the lens.',
        ],
      },
      questions: [
        mcq('easy', 'What happens to light as it travels from air into glass?', ['It bends away from the normal and speeds up', 'It bends towards the normal and slows down', 'It travels straight on without changing speed', 'It undergoes total internal reflection'], 1, 'Glass is optically denser than air, so light slows down and bends towards the normal.'),
        short('medium', 'State the two conditions required for total internal reflection to occur.', 'Light must be travelling from a denser medium to a less dense medium, and the angle of incidence must be greater than the critical angle.', [
          ['Denser to less dense medium', ['denser', 'less dense']],
          ['Angle of incidence greater than critical angle', ['critical angle', 'greater']],
        ]),
      ],
    }),
    topic({
      slug: 'electricity-and-circuits',
      title: 'Electricity & Circuits',
      summary: 'Use current, voltage, resistance and power relationships to analyse series and parallel circuits.',
      estMinutes: 45,
      diagram: 'circuit',
      content: {
        overview: [
          'Electric current is the rate of flow of charge. In a series circuit, current is the same at every point; in a parallel circuit, the current splits between branches.',
          'Potential difference is the energy transferred per unit charge. Resistance opposes current and is given by the ratio of potential difference to current. Ohm’s law applies when resistance stays constant as temperature changes.',
        ],
        keyPoints: [
          'Series: current constant, voltages add, total resistance is the sum of resistances.',
          'Parallel: voltage constant across branches, currents add, total resistance is less than the smallest branch resistance.',
          'Power is the rate of energy transfer: $P = VI = I^2R = V^2/R$.',
          'In a series circuit, the largest resistance dissipates the most power for the same current.',
        ],
        definitions: [
          { term: 'Current', meaning: 'The rate of flow of electric charge, measured in amperes (A).' },
          { term: 'Potential difference', meaning: 'The energy transferred per unit charge between two points, measured in volts (V).' },
          { term: 'Resistance', meaning: 'The opposition to current flow, measured in ohms (Ω).' },
        ],
        formulas: [
          { name: 'Charge and current', latex: 'Q = It', note: 'Charge in coulombs, current in amperes, time in seconds.' },
          { name: 'Ohm’s law and power', latex: 'V = IR, \\quad P = VI = I^2R', note: 'Energy transferred $E = Pt = VIt$.' },
          { name: 'Resistors in series and parallel', latex: 'R_s = R_1 + R_2 + \\cdots, \\qquad \\frac{1}{R_p} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\cdots', note: 'Parallel total resistance is always smaller than the smallest individual resistor.' },
        ],
        workedExamples: [
          {
            title: 'Analysing a series circuit',
            problem: 'A 12 V battery is connected to a 4.0 Ω resistor and a 2.0 Ω resistor in series. Find the current and the potential difference across each resistor.',
            steps: [
              'Total resistance $R = 4.0 + 2.0 = 6.0\\ \\Omega$.',
              'Current $I = \\frac{V}{R} = \\frac{12}{6.0} = 2.0\\text{ A}$.',
              'Voltage across 4.0 Ω: $V = IR = (2.0)(4.0) = 8.0\\text{ V}$.',
              'Voltage across 2.0 Ω: $V = (2.0)(2.0) = 4.0\\text{ V}$. These add to 12 V.',
            ],
            answer: R`$I = 2.0\text{ A}$; $V_{4\Omega} = 8.0\text{ V}$, $V_{2\Omega} = 4.0\text{ V}$`,
          },
        ],
        commonMistakes: [
          'Adding currents in a series circuit instead of keeping current constant.',
          'Forgetting to take the reciprocal after adding $1/R$ for parallel resistors.',
          'Mixing up potential difference (across components) with current (through components).',
        ],
        examTips: [
          'For combined circuits, redraw the circuit in stages, simplifying parallel branches first.',
          'Check your answer by confirming that voltages around each loop sum to the supply voltage.',
        ],
      },
      questions: [
        mcq('easy', 'Two 6 Ω resistors are connected in parallel. What is the total resistance?', ['12 Ω', '6 Ω', '3 Ω', '1.5 Ω'], 2, 'For two equal resistors in parallel, total resistance = R/2 = 6/2 = 3 Ω.'),
        structured('medium', 'A 60 W lamp is connected to a 240 V supply. Calculate the current through the lamp and its resistance.', 'Using P = VI: I = P/V = 60/240 = 0.25 A. Then R = V/I = 240/0.25 = 960 Ω.', [
          ['Uses P = VI to get I = 0.25 A', ['0.25', '0.25 a']],
          ['Uses V = IR to find resistance', ['960']],
          ['States correct unit ohm', ['ω', 'ohm']],
        ]),
      ],
    }),
    topic({
      slug: 'magnetism-and-electromagnetism',
      title: 'Magnetism & Electromagnetism',
      summary: 'Explain magnetic fields, the motor effect, electromagnetic induction and transformers.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Moving charges and magnets create magnetic fields. A current-carrying wire in a magnetic field experiences a force (the motor effect), which is the basis of electric motors and loudspeakers.',
          'Electromagnetic induction occurs when a conductor experiences a changing magnetic field, producing an induced potential difference. Transformers use this principle to change alternating voltages efficiently.',
        ],
        keyPoints: [
          'Magnetic field lines run from north to south outside a magnet.',
          'Use Fleming’s left-hand rule for the motor effect: thumb = force, first finger = field, second finger = current.',
          'The size of the induced voltage increases with faster movement, stronger magnetic field or more turns of wire.',
          'A step-up transformer increases voltage and decreases current; power is (ideally) conserved.',
        ],
        definitions: [
          { term: 'Electromagnetic induction', meaning: 'The production of a potential difference across a conductor when it experiences a changing magnetic field.' },
          { term: 'Motor effect', meaning: 'The force experienced by a current-carrying conductor in a magnetic field.' },
          { term: 'Transformer', meaning: 'A device that changes the size of an alternating voltage using electromagnetic induction.' },
        ],
        formulas: [
          { name: 'Transformer equation', latex: '\\frac{V_p}{V_s} = \\frac{N_p}{N_s}', note: 'For an ideal transformer, $V_pI_p = V_sI_s$.' },
          { name: 'Force on a conductor', latex: 'F = BIl', note: 'When the current is perpendicular to the magnetic field.' },
        ],
        workedExamples: [
          {
            title: 'Using the transformer equation',
            problem: 'A transformer has 1200 turns on the primary coil and 60 turns on the secondary coil. The primary voltage is 240 V. Calculate the secondary voltage.',
            steps: [
              'Use $\\frac{V_p}{V_s} = \\frac{N_p}{N_s}$.',
              'Substitute: $\\frac{240}{V_s} = \\frac{1200}{60} = 20$.',
              'So $V_s = \\frac{240}{20} = 12\\text{ V}$. This is a step-down transformer.',
            ],
            answer: R`$V_s = 12\text{ V}$`,
          },
        ],
        commonMistakes: [
          'Using the transformer equation with direct current (d.c.); transformers require alternating current.',
          'Reversing the primary and secondary turns ratios.',
          'Thinking a step-up transformer creates energy; it increases voltage while reducing current.',
        ],
        examTips: [
          'Describe how a transformer works in four steps: alternating current in primary → changing magnetic field in core → induced voltage in secondary → output voltage changed by turns ratio.',
          'For induction questions, mention “cutting magnetic field lines” or “changing magnetic flux linkage”.',
        ],
      },
      questions: [
        mcq('easy', 'A step-down transformer has more turns on the primary coil than on the secondary coil. Which statement is correct?', ['It increases voltage and increases current', 'It decreases voltage and increases current', 'It decreases voltage and decreases current', 'It converts a.c. to d.c.'], 1, 'A step-down transformer decreases voltage and, for an ideal transformer, increases current so that power is conserved.'),
        short('medium', 'Explain how a transformer uses electromagnetic induction to produce a voltage in the secondary coil.', 'An alternating current in the primary coil produces a changing magnetic field in the iron core. This changing field links the secondary coil and induces an alternating potential difference across it.', [
          ['Alternating current in primary creates changing magnetic field', ['alternating', 'changing magnetic', 'primary']],
          ['Changing field links secondary coil', ['secondary', 'core', 'links']],
          ['Induces alternating voltage in secondary', ['induced', 'voltage', 'potential difference']],
        ]),
      ],
    }),
  ],
};
