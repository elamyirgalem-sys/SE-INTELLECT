import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'additional-mathematics',
  name: 'Additional Mathematics',
  icon: 'Compass',
  color: '#2E5D4B',
  tagline: 'Advanced algebra, calculus and geometry',
  description:
    'Go beyond the core syllabus with rigorous algebra, coordinate geometry, vectors, matrices and an introduction to calculus.',
  topics: [
    topic({
      slug: 'functions-and-graphs',
      title: 'Functions & Graphs',
      summary: 'Work with composite and inverse functions, domain and range, and sketch transformations of graphs.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'A function maps each element of its domain to exactly one element of its range. Additional Mathematics requires precise notation and careful attention to restrictions on domain and range.',
          'You must be able to form composite functions, find inverses, and sketch graphs of transformations such as $y = f(x) + a$, $y = f(x + a)$, $y = af(x)$ and $y = f(ax)$.',
        ],
        keyPoints: [
          'For $fg(x)$, apply $g$ first; the domain of $fg$ is the set of $x$ in the domain of $g$ such that $g(x)$ lies in the domain of $f$.',
          'An inverse function exists only for one-to-one functions; its graph is a reflection in $y = x$.',
          'Transformations inside brackets affect the $x$-coordinate and behave in the opposite way to what you might expect.',
          'The range of $f^{-1}$ is the domain of $f$, and the domain of $f^{-1}$ is the range of $f$.',
        ],
        definitions: [
          { term: 'Composite function', meaning: 'A function formed by applying one function to the output of another, written $fg(x) = f(g(x))$.' },
          { term: 'Inverse function', meaning: 'The function that reverses the effect of the original one-to-one function.' },
          { term: 'Asymptote', meaning: 'A line that a curve approaches but never meets as $x$ or $y$ tends to infinity.' },
        ],
        formulas: [
          { name: 'Composite function', latex: '(f \\circ g)(x) = f(g(x))', note: 'Order matters: $fg \\neq gf$ in general.' },
          { name: 'Inverse function', latex: 'y = f(x) \\iff x = f^{-1}(y)', note: 'Swap $x$ and $y$ after writing $y = f(x)$, then rearrange.' },
          { name: 'Graph transformations', latex: 'f(x+a): \\text{ left by } a; \\quad f(x)+a: \\text{ up by } a; \\quad f(ax): \\text{ stretch by } \\frac{1}{a} \\text{ parallel to } x', note: 'Inside brackets affects $x$; outside affects $y$.' },
        ],
        workedExamples: [
          {
            title: 'Finding a composite function and its domain',
            problem: R`Given $f(x) = \sqrt{x+2}$ and $g(x) = 3x - 1$, find $fg(x)$ and state its domain.`,
            steps: [
              '$fg(x) = f(g(x)) = f(3x - 1) = \\sqrt{(3x - 1) + 2} = \\sqrt{3x + 1}$.',
              'For the square root to be real, $3x + 1 \\geq 0$.',
              'So $x \\geq -\\frac{1}{3}$. The domain is $\\{x \\in \\mathbb{R} : x \\geq -\\frac{1}{3}\\}$.',
            ],
            answer: R`$fg(x) = \sqrt{3x+1}$, domain $x \geq -\frac{1}{3}$.`,
          },
          {
            title: 'Finding an inverse function',
            problem: R`Find $f^{-1}(x)$ for $f(x) = x^2 - 4x + 7$ with domain $x \geq 2$.`,
            steps: [
              'Complete the square: $f(x) = (x - 2)^2 + 3$.',
              'Let $y = (x-2)^2 + 3$. Since $x \\geq 2$, we take the positive square root when rearranging.',
              '$(x-2)^2 = y - 3$, so $x - 2 = \\sqrt{y - 3}$ (positive root because $x \\geq 2$).',
              'Hence $x = 2 + \\sqrt{y - 3}$, so $f^{-1}(x) = 2 + \\sqrt{x - 3}$ for $x \\geq 3$.',
            ],
            answer: R`$f^{-1}(x) = 2 + \sqrt{x-3}$, $x \geq 3$.`,
          },
        ],
        commonMistakes: [
          'Forgetting to restrict the domain of an inverse to the range of the original function.',
          'Assuming $(f^{-1}(x)) = 1/f(x)$; the inverse is not the reciprocal.',
          'Shifting a graph in the wrong direction for $f(x+a)$: it moves left by $a$.',
        ],
        examTips: [
          'State domains and ranges using set notation or inequalities, as requested.',
          'Check an inverse by verifying $f(f^{-1}(x)) = x$.',
        ],
      },
      questions: [
        mcq('easy', R`If $f(x) = 2x + 3$ and $g(x) = x^2$, what is $fg(x)$?`, [R`$(2x+3)^2$`, R`$2x^2 + 3$`, R`$4x^2 + 3$`, R`$2x^2 + 9$`], 1, R`$fg(x) = f(g(x)) = f(x^2) = 2x^2 + 3$. Note that $gf(x) = g(2x+3) = (2x+3)^2$, which is different.`),
        short('medium', R`Given $f(x) = \frac{3x-1}{2}$, find $f^{-1}(x)$.`, R`Let $y = \frac{3x-1}{2}$. Swap $x$ and $y$: $x = \frac{3y-1}{2}$. Then $2x = 3y - 1$, so $3y = 2x + 1$ and $y = \frac{2x+1}{3}$. Thus $f^{-1}(x) = \frac{2x+1}{3}$.`, [
          ['Swaps x and y or rearranges for x', ['x = (3y', '2x = 3y', '3y = 2x']],
          ['Obtains f inverse = (2x+1)/3', ['(2x+1)/3', '(2x + 1)/3', '2x/3']],
        ]),
      ],
    }),
    topic({
      slug: 'quadratic-theory',
      title: 'Quadratic Theory',
      summary: 'Use completing the square, the discriminant and sum and product of roots to solve and analyse quadratic problems.',
      estMinutes: 40,
      diagram: 'parabola',
      content: {
        overview: [
          'Quadratic theory extends beyond solving equations. You need to complete the square to find turning points and ranges, use the discriminant to determine the nature of roots, and relate the coefficients of a quadratic to the sum and product of its roots.',
          'These ideas connect algebra to graphs and inequalities, and are frequently examined in unfamiliar algebraic contexts.',
        ],
        keyPoints: [
          'Completing the square gives the vertex form $a(x-h)^2 + k$ directly.',
          'The discriminant $b^2 - 4ac$ determines whether roots are real, repeated or non-real.',
          'For $ax^2 + bx + c = 0$ with roots $\\alpha$ and $\\beta$: $\\alpha + \\beta = -b/a$ and $\\alpha\\beta = c/a$.',
          'A quadratic inequality such as $x^2 - 5x + 6 > 0$ is solved using the critical values from the corresponding equation.',
        ],
        definitions: [
          { term: 'Discriminant', meaning: R`The expression $b^2 - 4ac$ that determines the nature of the roots of a quadratic equation.` },
          { term: 'Vertex form', meaning: R`The completed-square form $a(x-h)^2 + k$, from which the vertex $(h, k)$ can be read off.` },
          { term: 'Repeated root', meaning: 'A root that occurs twice, when the discriminant equals zero and the graph touches the $x$-axis.' },
        ],
        formulas: [
          { name: 'Completed square', latex: 'ax^2 + bx + c = a\\left(x + \\frac{b}{2a}\\right)^2 + c - \\frac{b^2}{4a}', note: 'Use to find the maximum or minimum value.' },
          { name: 'Sum and product of roots', latex: '\\alpha + \\beta = -\\frac{b}{a}, \\qquad \\alpha\\beta = \\frac{c}{a}', note: 'Useful for forming equations from roots.' },
          { name: 'Discriminant', latex: '\\Delta = b^2 - 4ac', note: '$\\Delta > 0$: two distinct real roots; $\\Delta = 0$: repeated root; $\\Delta < 0$: no real roots.' },
        ],
        workedExamples: [
          {
            title: 'Using the discriminant',
            problem: R`Find the values of $m$ for which the equation $x^2 + (m+2)x + 9 = 0$ has two distinct real roots.`,
            steps: [
              'For two distinct real roots, $b^2 - 4ac > 0$.',
              'Here $a = 1$, $b = m+2$, $c = 9$: $(m+2)^2 - 36 > 0$.',
              'So $(m+2)^2 > 36$, giving $m+2 > 6$ or $m+2 < -6$.',
              'Hence $m > 4$ or $m < -8$.',
            ],
            answer: R`$m > 4$ or $m < -8$.`,
          },
          {
            title: 'Forming an equation from its roots',
            problem: R`The roots of a quadratic are $\alpha$ and $\beta$ with $\alpha + \beta = 5$ and $\alpha\beta = -3$. Form the quadratic equation with integer coefficients.`,
            steps: [
              'A quadratic with roots $\\alpha, \\beta$ is $x^2 - (\\alpha+\\beta)x + \\alpha\\beta = 0$.',
              'Substitute the sum and product: $x^2 - 5x + (-3) = 0$.',
              'So the equation is $x^2 - 5x - 3 = 0$.',
            ],
            answer: R`$x^2 - 5x - 3 = 0$`,
          },
        ],
        commonMistakes: [
          'Dividing by $a$ only on one side when completing the square.',
          'Forgetting to flip the inequality sign around critical values; sketch the parabola to check.',
          'Writing $\\alpha + \\beta = b/a$ instead of $-b/a$.',
        ],
        examTips: [
          'Sketch the parabola to solve quadratic inequalities and check whether the solution lies between or outside the roots.',
          'When a question says “exactly one root” or “touches the x-axis”, set the discriminant equal to zero.',
        ],
      },
      questions: [
        mcq('easy', R`What is the discriminant of $2x^2 - 3x + 5 = 0$?`, [R`$-31$`, R`$31$`, R`$-49$`, R`$49$`], 0, R`$\Delta = b^2 - 4ac = (-3)^2 - 4(2)(5) = 9 - 40 = -31$.`),
        structured('hard', R`Express $3x^2 - 12x + 7$ in the form $a(x-h)^2 + k$ and hence state the minimum value.`, R`$3x^2 - 12x + 7 = 3(x^2 - 4x) + 7 = 3[(x-2)^2 - 4] + 7 = 3(x-2)^2 - 12 + 7 = 3(x-2)^2 - 5$. Since $3(x-2)^2 \geq 0$, the minimum value is $-5$, occurring at $x = 2$.`, [
          ['Factors out 3', ['3(x^2 - 4x)', '3(x² - 4x)', '3(x^2-4x)']],
          ['Completes the square inside bracket', ['(x-2)^2 - 4', '(x - 2)^2 - 4', '(x-2)^2-4']],
          ['Expands to 3(x-2)^2 - 5', ['3(x-2)^2 - 5', '3(x - 2)^2 - 5', '3(x-2)^2-5']],
          ['States minimum -5 at x = 2', ['-5', 'minimum']],
        ]),
      ],
    }),
    topic({
      slug: 'binomial-theorem',
      title: 'Binomial Theorem',
      summary: 'Expand binomial expressions using Pascal’s triangle and combinations, and find specific terms and approximations.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'The binomial theorem gives a systematic way to expand $(a+b)^n$ for positive integer $n$ without multiplying brackets repeatedly. The coefficients are binomial coefficients, written $\\binom{n}{r}$ or $^nC_r$.',
          'You need to use the general term to find a particular term or coefficient, and to expand expressions such as $(1 + kx)^n$ to approximate values for small $x$.',
        ],
        keyPoints: [
          'The expansion of $(a+b)^n$ has $n+1$ terms, with powers of $a$ decreasing and powers of $b$ increasing.',
          'The coefficient of the term in $a^{n-r}b^r$ is $\\binom{n}{r} = \\frac{n!}{r!(n-r)!}$.',
          'The general term is $\\binom{n}{r} a^{n-r} b^r$.',
          'For $(1+x)^n$ with $|x|$ small, higher powers of $x$ become negligible, allowing approximation.',
        ],
        definitions: [
          { term: 'Binomial coefficient', meaning: R`The number $\binom{n}{r}$, equal to the number of ways of choosing $r$ objects from $n$ without regard to order.` },
          { term: 'General term', meaning: R`The term $\binom{n}{r}a^{n-r}b^r$ in the expansion of $(a+b)^n$.` },
          { term: 'Factorial', meaning: R`The product $n! = n(n-1)(n-2)\cdots 1$, with $0! = 1$.` },
        ],
        formulas: [
          { name: 'Binomial theorem', latex: '(a+b)^n = \\sum_{r=0}^{n} \\binom{n}{r} a^{n-r} b^r', note: 'Valid for positive integer $n$.' },
          { name: 'Binomial coefficient', latex: '\\binom{n}{r} = \\frac{n!}{r!(n-r)!}', note: 'Also written $^nC_r$.' },
          { name: 'Useful special case', latex: '(1+x)^n = 1 + nx + \\frac{n(n-1)}{2!}x^2 + \\cdots', note: 'For small $x$, higher powers may be ignored.' },
        ],
        workedExamples: [
          {
            title: 'Finding a particular coefficient',
            problem: R`Find the coefficient of $x^3$ in the expansion of $(2 + 3x)^6$.`,
            steps: [
              'The general term is $\\binom{6}{r} 2^{6-r} (3x)^r$.',
              'For the $x^3$ term, $r = 3$: $\\binom{6}{3} 2^3 (3x)^3$.',
              '$\\binom{6}{3} = 20$, $2^3 = 8$, $3^3 = 27$.',
              'Coefficient $= 20 \\times 8 \\times 27 = 4320$.',
            ],
            answer: '$4320$',
          },
          {
            title: 'Expanding a binomial',
            problem: R`Expand $(1 + 2x)^4$.`,
            steps: [
              'Using binomial coefficients $1, 4, 6, 4, 1$: $(1)^4 + 4(1)^3(2x) + 6(1)^2(2x)^2 + 4(1)(2x)^3 + (2x)^4$.',
              'Simplify each term: $1 + 8x + 24x^2 + 32x^3 + 16x^4$.',
            ],
            answer: R`$1 + 8x + 24x^2 + 32x^3 + 16x^4$`,
          },
        ],
        commonMistakes: [
          'Forgetting to raise the coefficient of $x$ to the power $r$ as well as $x$.',
          'Using $r$ instead of $r-1$ when counting terms, or confusing the power of $b$ with the term number.',
          'Dropping the sign when $b$ is negative; keep negative terms in brackets.',
        ],
        examTips: [
          'Write down the general term first for “find the coefficient of” questions.',
          'Check the expansion by substituting $x = 1$ into both sides when all terms are present.',
        ],
      },
      questions: [
        mcq('easy', R`What is the coefficient of $x^2$ in the expansion of $(1 + 3x)^5$?`, [R`$90$`, R`$45$`, R`$270$`, R`$30$`], 0, R`Coefficient $= \binom{5}{2} 3^2 = 10 \times 9 = 90$.`),
        short('medium', R`Find the term in $x^4$ in the expansion of $(x + 2)^7$.`, R`The general term is $\binom{7}{r} x^{7-r} 2^r$. For $x^4$, $7 - r = 4$, so $r = 3$. Term $= \binom{7}{3} x^4 2^3 = 35 \times 8 x^4 = 280x^4$.`, [
          ['Uses general term with r = 3', ['r = 3', 'r=3', '7 - r = 4', '7-r=4']],
          ['Uses binomial coefficient 35', ['35']],
          ['Includes 2^3 = 8 or term 280x^4', ['8', '280']],
        ]),
      ],
    }),
    topic({
      slug: 'logarithms-and-exponentials',
      title: 'Logarithms & Exponentials',
      summary: 'Use the laws of logarithms, solve exponential and logarithmic equations, and work with the natural exponential function.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Logarithms are the inverses of exponentials. The statement $y = a^x$ is equivalent to $\\log_a y = x$. Logarithms turn multiplication into addition, which makes them powerful for solving equations with unknown powers.',
          'You must know the laws of logarithms, solve equations of the form $a^x = b$, and work with natural logarithms and the exponential function $e^x$, including graph features.',
        ],
        keyPoints: [
          '$\\log_a 1 = 0$, $\\log_a a = 1$, and $\\log_a a^x = x$.',
          'The laws: $\\log(xy) = \\log x + \\log y$, $\\log(x/y) = \\log x - \\log y$, $\\log(x^n) = n\\log x$.',
          'To solve $a^x = b$, take logarithms of both sides: $x\\log a = \\log b$.',
          'The graph of $y = e^x$ has asymptote $y = 0$ and passes through $(0, 1)$; $y = \\ln x$ is its reflection in $y = x$.',
        ],
        definitions: [
          { term: 'Logarithm', meaning: R`The power to which a base must be raised to produce a given number: $y = \\log_a x \\iff a^y = x$.` },
          { term: 'Natural logarithm', meaning: R`The logarithm to base $e$, written $\\ln x$.` },
          { term: 'Exponential function', meaning: R`A function of the form $f(x) = a^x$ with $a > 0$, or specifically $e^x$.` },
        ],
        formulas: [
          { name: 'Definition of logarithm', latex: 'y = \\log_a x \\iff x = a^y', note: 'Requires $x > 0$, $a > 0$, $a \\neq 1$.' },
          { name: 'Laws of logarithms', latex: '\\log_a(xy) = \\log_a x + \\log_a y, \\quad \\log_a\\frac{x}{y} = \\log_a x - \\log_a y, \\quad \\log_a(x^n) = n\\log_a x', note: 'The same laws apply to natural logarithms.' },
          { name: 'Change of base', latex: '\\log_a x = \\frac{\\log_b x}{\\log_b a}', note: 'Useful when a calculator only has $\\log_{10}$ and $\\ln$.' },
        ],
        workedExamples: [
          {
            title: 'Solving an exponential equation',
            problem: R`Solve $3^{2x-1} = 20$, giving your answer to 3 significant figures.`,
            steps: [
              'Take logarithms of both sides: $(2x - 1)\\log 3 = \\log 20$.',
              'So $2x - 1 = \\frac{\\log 20}{\\log 3} \\approx 2.7268$.',
              'Then $2x \\approx 3.7268$ and $x \\approx 1.8634$.',
              'To 3 significant figures, $x = 1.86$.',
            ],
            answer: R`$x \approx 1.86$`,
          },
          {
            title: 'Solving a logarithmic equation',
            problem: R`Solve $\log_2(x + 3) + \log_2(x - 1) = 3$.`,
            steps: [
              'Combine using the product law: $\\log_2[(x+3)(x-1)] = 3$.',
              'Rewrite in exponential form: $(x+3)(x-1) = 2^3 = 8$.',
              'Expand: $x^2 + 2x - 3 = 8$, so $x^2 + 2x - 11 = 0$.',
              'Quadratic formula: $x = \\frac{-2 \\pm \\sqrt{4 + 44}}{2} = -1 \\pm 2\\sqrt{3}$. Since $x > 1$ for the logarithms to be defined, $x = -1 + 2\\sqrt{3} \\approx 2.46$.',
            ],
            answer: R`$x = -1 + 2\sqrt{3} \approx 2.46$`,
          },
        ],
        commonMistakes: [
          'Writing $\\log(x+y) = \\log x + \\log y$; the sum law applies to multiplication inside the logarithm.',
          'Forgetting to check that the arguments of logarithms are positive.',
          'Applying the power law incorrectly: $\\log x^2 = 2\\log x$, not $(\\log x)^2$.',
        ],
        examTips: [
          'When solving logarithmic equations, always check each solution in the original equation.',
          'For “solve exactly” questions, leave answers in logarithmic or surd form unless told to round.',
        ],
      },
      questions: [
        mcq('easy', R`What is the value of $\log_3 81$?`, [R`$3$`, R`$4$`, R`$27$`, R`$9$`], 1, R`$81 = 3^4$, so $\log_3 81 = 4$.`),
        short('medium', R`Solve $5^{x} = 12$, giving your answer to 3 significant figures.`, R`Take logarithms: $x \log 5 = \log 12$, so $x = \frac{\log 12}{\log 5} \approx 1.5439$. To 3 significant figures, $x = 1.54$.`, [
          ['Takes logarithms of both sides', ['log', 'ln']],
          ['Divides log 12 by log 5', ['log 12', 'log12', 'ln 12', 'ln12']],
          ['Answer 1.54', ['1.54']],
        ]),
      ],
    }),
    topic({
      slug: 'coordinate-geometry',
      title: 'Coordinate Geometry',
      summary: 'Use coordinate geometry of lines and circles, including gradients, perpendicularity, distance and tangents.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Coordinate geometry links algebra and geometry. You need to find gradients, midpoints and distances, determine equations of lines, and work with the equation of a circle in both standard and expanded forms.',
          'For circles, completing the square reveals the centre and radius. A tangent to a circle is perpendicular to the radius at the point of contact.',
        ],
        keyPoints: [
          'Gradient $m = \\frac{y_2 - y_1}{x_2 - x_1}$; parallel lines have equal gradients; perpendicular gradients multiply to $-1$.',
          'The equation of a circle with centre $(a, b)$ and radius $r$ is $(x-a)^2 + (y-b)^2 = r^2$.',
          'The expanded form $x^2 + y^2 + 2gx + 2fy + c = 0$ can be converted to centre-radius form by completing the square.',
          'A tangent at point $P$ is perpendicular to the radius at $P$.',
        ],
        definitions: [
          { term: 'Gradient', meaning: 'The slope of a line, equal to the change in $y$ divided by the change in $x$.' },
          { term: 'Perpendicular lines', meaning: 'Lines that meet at right angles; the product of their gradients is $-1$.' },
          { term: 'Tangent to a circle', meaning: 'A line that touches the circle at exactly one point and is perpendicular to the radius there.' },
        ],
        formulas: [
          { name: 'Distance and midpoint', latex: 'd = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}, \\qquad M = \\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)', note: 'Derived from Pythagoras.' },
          { name: 'Equation of a circle', latex: '(x-a)^2 + (y-b)^2 = r^2', note: 'Centre $(a,b)$, radius $r$.' },
          { name: 'Perpendicular gradient', latex: 'm_1 m_2 = -1 \\implies m_2 = -\\frac{1}{m_1}', note: 'Provided neither line is vertical.' },
        ],
        workedExamples: [
          {
            title: 'Finding the centre and radius of a circle',
            problem: R`Find the centre and radius of the circle $x^2 + y^2 - 6x + 8y - 11 = 0$.`,
            steps: [
              'Group terms: $(x^2 - 6x) + (y^2 + 8y) = 11$.',
              'Complete the square: $(x - 3)^2 - 9 + (y + 4)^2 - 16 = 11$.',
              'So $(x - 3)^2 + (y + 4)^2 = 11 + 9 + 16 = 36$.',
              'The centre is $(3, -4)$ and the radius is $\\sqrt{36} = 6$.',
            ],
            answer: 'Centre $(3, -4)$, radius $6$.',
          },
          {
            title: 'Finding a tangent equation',
            problem: R`A circle has centre $C(2, 1)$ and passes through $P(6, 4)$. Find the equation of the tangent at $P$.`,
            steps: [
              'Gradient of radius $CP$: $m = \\frac{4 - 1}{6 - 2} = \\frac{3}{4}$.',
              'The tangent is perpendicular, so its gradient is $-\\frac{4}{3}$.',
              'Using $y - y_1 = m(x - x_1)$: $y - 4 = -\\frac{4}{3}(x - 6)$.',
              'Multiply by 3: $3y - 12 = -4x + 24$, so $4x + 3y - 36 = 0$.',
            ],
            answer: R`$4x + 3y - 36 = 0$`,
          },
        ],
        commonMistakes: [
          'Using the radius instead of $r^2$ in the circle equation.',
          'Forgetting to change signs when reading the centre from $(x-a)^2 + (y-b)^2$: the centre is $(a, b)$, not $(-a, -b)$.',
          'Using the radius gradient as the tangent gradient instead of the negative reciprocal.',
        ],
        examTips: [
          'Sketch the line or circle to check whether your answer is plausible.',
          'When a line is a tangent, set the discriminant of the substituted quadratic to zero as an alternative method.',
        ],
      },
      questions: [
        mcq('easy', R`What is the radius of the circle $(x-2)^2 + (y+5)^2 = 49$?`, [R`$49$`, R`$7$`, R`$14$`, R`$\sqrt{7}$`], 1, R`The right-hand side is $r^2 = 49$, so the radius is $\sqrt{49} = 7$.`),
        structured('hard', R`The line $y = 2x + k$ is a tangent to the circle $x^2 + y^2 = 20$. Find the possible values of $k$.`, R`Substitute $y = 2x + k$ into the circle: $x^2 + (2x+k)^2 = 20$, so $5x^2 + 4kx + k^2 - 20 = 0$. For tangency, the discriminant is zero: $(4k)^2 - 4(5)(k^2 - 20) = 0$. This gives $16k^2 - 20k^2 + 400 = 0$, so $-4k^2 + 400 = 0$ and $k^2 = 100$. Hence $k = \pm 10$.`, [
          ['Substitutes line into circle', ['x^2 + (2x', '5x^2 + 4kx', '5x² + 4kx']],
          ['Sets discriminant to zero', ['discriminant', 'b^2 - 4ac', '= 0']],
          ['Forms equation in k', ['16k^2', '20k^2', '400', 'k^2 = 100', 'k² = 100']],
          ['Finds k = ±10', ['10', '-10']],
        ]),
      ],
    }),
    topic({
      slug: 'circular-measure-and-trigonometry',
      title: 'Circular Measure & Trigonometry',
      summary: 'Work in radians, calculate arc length, sector area and segment area, and solve trigonometric equations and identities.',
      estMinutes: 45,
      diagram: 'triangle',
      content: {
        overview: [
          'Circular measure uses radians, where $\\pi$ radians $= 180^\\circ$. Arc length and sector area formulas are simpler in radians, and you must be able to find the area of a segment by subtracting a triangle from a sector.',
          'Trigonometry in Additional Mathematics includes the graphs of $\\sin$, $\\cos$ and $\\tan$, solving equations over a given interval, and using identities such as $\\sin^2\\theta + \\cos^2\\theta = 1$ and $\\tan\\theta = \\sin\\theta/\\cos\\theta$.',
        ],
        keyPoints: [
          'Convert degrees to radians by multiplying by $\\pi/180$.',
          'Arc length $s = r\\theta$ and sector area $A = \\frac{1}{2}r^2\\theta$, with $\\theta$ in radians.',
          'Area of a segment $=$ area of sector $-$ area of triangle $= \\frac{1}{2}r^2(\\theta - \\sin\\theta)$.',
          'When solving trigonometric equations, find all solutions in the required interval using the symmetry of the graphs.',
        ],
        definitions: [
          { term: 'Radian', meaning: 'The angle subtended at the centre of a circle by an arc equal in length to the radius.' },
          { term: 'Sector', meaning: 'The region of a circle bounded by two radii and an arc.' },
          { term: 'Segment', meaning: 'The region of a circle bounded by a chord and an arc.' },
        ],
        formulas: [
          { name: 'Arc length and sector area', latex: 's = r\\theta, \\qquad A = \\frac{1}{2}r^2\\theta', note: '$\\theta$ must be in radians.' },
          { name: 'Segment area', latex: 'A = \\frac{1}{2}r^2(\\theta - \\sin\\theta)', note: 'For a minor segment with angle $\\theta$ in radians.' },
          { name: 'Trigonometric identities', latex: '\\sin^2\\theta + \\cos^2\\theta = 1, \\qquad \\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}', note: 'Also $\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$.' },
        ],
        workedExamples: [
          {
            title: 'Finding the area of a segment',
            problem: R`A circle has radius $10\text{ cm}$. A minor sector has angle $\frac{2\pi}{3}$ radians. Find the area of the corresponding minor segment, giving your answer to 3 significant figures.`,
            steps: [
              'Sector area $= \\frac{1}{2}r^2\\theta = \\frac{1}{2}(100)\\left(\\frac{2\\pi}{3}\\right) = \\frac{100\\pi}{3} \\approx 104.72\\text{ cm}^2$.',
              'Triangle area $= \\frac{1}{2}r^2\\sin\\theta = \\frac{1}{2}(100)\\sin\\left(\\frac{2\\pi}{3}\\right) = 50 \\times \\frac{\\sqrt{3}}{2} = 25\\sqrt{3} \\approx 43.30\\text{ cm}^2$.',
              'Segment area $= 104.72 - 43.30 = 61.42\\text{ cm}^2 \\approx 61.4\\text{ cm}^2$ (3 s.f.).',
            ],
            answer: R`$61.4\text{ cm}^2$`,
          },
          {
            title: 'Solving a trigonometric equation',
            problem: R`Solve $3\sin^2 x - 2 = 0$ for $0 \leq x \leq 2\pi$, giving answers in radians to 2 decimal places.`,
            steps: [
              '$\\sin^2 x = \\frac{2}{3}$, so $\\sin x = \\pm\\sqrt{\\frac{2}{3}} \\approx \\pm 0.8165$.',
              'Principal value: $x = \\sin^{-1}(0.8165) \\approx 0.9553$.',
              'Solutions with positive sine: $x \\approx 0.96$ and $x \\approx \\pi - 0.9553 \\approx 2.19$.',
              'Solutions with negative sine: $x \\approx \\pi + 0.9553 \\approx 4.10$ and $x \\approx 2\\pi - 0.9553 \\approx 5.33$.',
            ],
            answer: R`$x \approx 0.96, 2.19, 4.10, 5.33$ radians.`,
          },
        ],
        commonMistakes: [
          'Using degree-mode formulas or calculator settings when working in radians.',
          'Forgetting the negative square root when solving $\\sin^2 x = k$, missing half the solutions.',
          'Using the sector area formula for a segment without subtracting the triangle.',
        ],
        examTips: [
          'Always check whether the question specifies degrees or radians before starting.',
          'For segment questions, draw the sector and triangle separately to avoid using the wrong angle.',
        ],
      },
      questions: [
        mcq('easy', R`What is $150^\circ$ in radians?`, [R`$\frac{5\pi}{6}$`, R`$\frac{2\pi}{3}$`, R`$\frac{3\pi}{4}$`, R`$\frac{5\pi}{4}$`], 0, R`$150 \times \frac{\pi}{180} = \frac{5\pi}{6}$.`),
        short('medium', R`A sector of a circle has radius $8\text{ cm}$ and angle $1.2$ radians. Calculate the arc length and sector area.`, R`Arc length $s = r\theta = 8 \times 1.2 = 9.6\text{ cm}$. Sector area $= \frac{1}{2}r^2\theta = \frac{1}{2}(64)(1.2) = 38.4\text{ cm}^2$.`, [
          ['Uses s = rθ', ['rθ', '8 × 1.2', '8 x 1.2', '8*1.2']],
          ['Arc length 9.6 cm', ['9.6']],
          ['Sector area 38.4 cm²', ['38.4']],
        ]),
      ],
    }),
    topic({
      slug: 'vectors-and-matrices',
      title: 'Vectors & Matrices',
      summary: 'Use vector geometry in two and three dimensions, and perform matrix operations, determinants and transformations.',
      estMinutes: 45,
      diagram: 'vector',
      content: {
        overview: [
          'Vectors describe quantities with magnitude and direction. In Additional Mathematics you work with position vectors, scalar products, vector equations of lines and geometric proofs in two and three dimensions.',
          'Matrices are rectangular arrays of numbers that represent transformations and systems of equations. You need to add, multiply, find determinants and inverses of $2 \\times 2$ matrices, and interpret transformations.',
        ],
        keyPoints: [
          'The scalar product $\\mathbf{a}\\cdot\\mathbf{b} = |\\mathbf{a}||\\mathbf{b}|\\cos\\theta$ is used to find angles and test perpendicularity.',
          'A $2 \\times 2$ matrix $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ has determinant $ad - bc$ and is invertible only if the determinant is non-zero.',
          'Matrix multiplication is not commutative: in general $AB \\neq BA$.',
          'A system of linear equations can be solved using the inverse matrix or row reduction.',
        ],
        definitions: [
          { term: 'Scalar product', meaning: R`The dot product $\mathbf{a}\cdot\mathbf{b} = a_1b_1 + a_2b_2 + a_3b_3$, a scalar equal to $|\mathbf{a}||\mathbf{b}|\cos\theta$.` },
          { term: 'Determinant', meaning: 'A scalar value associated with a square matrix that indicates whether the matrix is invertible and how it scales area or volume.' },
          { term: 'Inverse matrix', meaning: R`A matrix $A^{-1}$ such that $AA^{-1} = A^{-1}A = I$, where $I$ is the identity matrix.` },
        ],
        formulas: [
          { name: 'Scalar product', latex: '\\mathbf{a}\\cdot\\mathbf{b} = |\\mathbf{a}||\\mathbf{b}|\\cos\\theta', note: 'Perpendicular vectors have scalar product 0.' },
          { name: 'Determinant and inverse of a 2×2 matrix', latex: 'A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}, \\quad \\det A = ad - bc, \\quad A^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}', note: 'Requires $ad - bc \\neq 0$.' },
          { name: 'Vector equation of a line', latex: '\\mathbf{r} = \\mathbf{a} + t\\mathbf{d}', note: '$\\mathbf{a}$ is a point on the line, $\\mathbf{d}$ a direction vector.' },
        ],
        workedExamples: [
          {
            title: 'Finding an angle using the scalar product',
            problem: R`Given $\mathbf{a} = 2\mathbf{i} + \mathbf{j} - 2\mathbf{k}$ and $\mathbf{b} = \mathbf{i} + 2\mathbf{j} + 2\mathbf{k}$, find the angle between $\mathbf{a}$ and $\mathbf{b}$.`,
            steps: [
              '$\\mathbf{a}\\cdot\\mathbf{b} = (2)(1) + (1)(2) + (-2)(2) = 2 + 2 - 4 = 0$.',
              'Since the scalar product is zero and both vectors are non-zero, the vectors are perpendicular.',
              'Therefore the angle between them is $90^\\circ$ or $\\frac{\\pi}{2}$ radians.',
            ],
            answer: R`$90^\circ$ ($\frac{\pi}{2}$ radians)`,
          },
          {
            title: 'Inverting a 2×2 matrix and solving a system',
            problem: R`Use the inverse matrix to solve $2x + 3y = 7$ and $x - y = 1$.`,
            steps: [
              'Write as $\\begin{pmatrix} 2 & 3 \\\\ 1 & -1 \\end{pmatrix}\\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\begin{pmatrix} 7 \\\\ 1 \\end{pmatrix}$.',
              'Determinant $= (2)(-1) - (3)(1) = -5$.',
              'Inverse $= -\\frac{1}{5}\\begin{pmatrix} -1 & -3 \\\\ -1 & 2 \\end{pmatrix}$.',
              'Multiply by the constant vector: $\\begin{pmatrix} x \\\\ y \\end{pmatrix} = -\\frac{1}{5}\\begin{pmatrix} -7 - 3 \\\\ -7 + 2 \\end{pmatrix} = -\\frac{1}{5}\\begin{pmatrix} -10 \\\\ -5 \\end{pmatrix} = \\begin{pmatrix} 2 \\\\ 1 \\end{pmatrix}$. So $x = 2$, $y = 1$.',
            ],
            answer: R`$x = 2$, $y = 1$`,
          },
        ],
        commonMistakes: [
          'Forgetting to swap $a$ and $d$ and change the signs of $b$ and $c$ when finding a $2\\times2$ inverse.',
          'Assuming matrix multiplication is commutative.',
          'Dropping the negative sign when computing the scalar product with negative components.',
        ],
        examTips: [
          'Check a matrix inverse by multiplying it by the original matrix to see if you get the identity.',
          'For geometric proofs, keep vectors in component form and look for scalar multiples or zero scalar products.',
        ],
      },
      questions: [
        mcq('easy', R`What is the determinant of $\begin{pmatrix} 4 & 3 \\ 2 & 5 \end{pmatrix}$?`, [R`$14$`, R`$26$`, R`$20$`, R`$-14$`], 0, R`$\det = (4)(5) - (3)(2) = 20 - 6 = 14$.`),
        short('medium', R`Find the inverse of $A = \begin{pmatrix} 3 & 1 \\ 5 & 2 \end{pmatrix}$.`, R`$\det A = (3)(2) - (1)(5) = 1$. So $A^{-1} = \frac{1}{1}\begin{pmatrix} 2 & -1 \\ -5 & 3 \end{pmatrix} = \begin{pmatrix} 2 & -1 \\ -5 & 3 \end{pmatrix}$.`, [
          ['Calculates determinant = 1', ['det', '1']],
          ['Swaps leading diagonal and negates off-diagonal', ['2', '-1', '-5', '3']],
        ]),
      ],
    }),
    topic({
      slug: 'differentiation-and-integration',
      title: 'Differentiation & Integration',
      summary: 'Differentiate and integrate powers, exponentials, logarithms and trigonometric functions, and apply calculus to curves and rates of change.',
      estMinutes: 50,
      diagram: 'tangent',
      content: {
        overview: [
          'Calculus is the mathematics of change. Differentiation gives gradients and rates of change; integration reverses differentiation and gives areas under curves.',
          'In Additional Mathematics you must differentiate and integrate powers, $e^x$, $\\ln x$, $\\sin x$ and $\\cos x$, apply the chain rule, and use definite integrals to find areas between curves and lines.',
        ],
        keyPoints: [
          'Power rule: $\\frac{d}{dx}(x^n) = nx^{n-1}$; integration: $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + c$ for $n \\neq -1$.',
          'Derivatives: $\\frac{d}{dx}(e^x) = e^x$, $\\frac{d}{dx}(\\ln x) = \\frac{1}{x}$, $\\frac{d}{dx}(\\sin x) = \\cos x$, $\\frac{d}{dx}(\\cos x) = -\\sin x$.',
          'Chain rule: $\\frac{dy}{dx} = \\frac{dy}{du} \\times \\frac{du}{dx}$.',
          'Definite integrals give signed area; split the integral where the curve crosses the $x$-axis and take absolute values for total area.',
        ],
        definitions: [
          { term: 'Stationary point', meaning: 'A point where the gradient of a curve is zero, found by solving $dy/dx = 0$.' },
          { term: 'Definite integral', meaning: R`The value $\int_a^b f(x)\,dx$, representing the signed area between the curve and the $x$-axis from $x=a$ to $x=b$.` },
          { term: 'Chain rule', meaning: R`A rule for differentiating composite functions: $\frac{d}{dx}[f(g(x))] = f'(g(x))g'(x)$.` },
        ],
        formulas: [
          { name: 'Standard derivatives', latex: '\\frac{d}{dx}(x^n) = nx^{n-1}, \\quad \\frac{d}{dx}(e^x) = e^x, \\quad \\frac{d}{dx}(\\sin x) = \\cos x, \\quad \\frac{d}{dx}(\\cos x) = -\\sin x', note: 'Angles in radians for trigonometric derivatives.' },
          { name: 'Standard integrals', latex: '\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + c, \\quad \\int e^x\\,dx = e^x + c, \\quad \\int \\sin x\\,dx = -\\cos x + c', note: 'Add $c$ for indefinite integrals.' },
          { name: 'Area under a curve', latex: 'A = \\int_a^b y\\,dx', note: 'Subtract integrals for areas between curves.' },
        ],
        workedExamples: [
          {
            title: 'Using the chain rule',
            problem: R`Differentiate $y = (3x^2 + 1)^4$.`,
            steps: [
              'Let $u = 3x^2 + 1$, so $y = u^4$.',
              '$\\frac{du}{dx} = 6x$ and $\\frac{dy}{du} = 4u^3$.',
              'By the chain rule, $\\frac{dy}{dx} = 4u^3 \\times 6x = 24x(3x^2 + 1)^3$.',
            ],
            answer: R`$\frac{dy}{dx} = 24x(3x^2 + 1)^3$`,
          },
          {
            title: 'Finding the area under a curve',
            problem: R`Find the area enclosed between the curve $y = x^2 + 1$, the $x$-axis, and the lines $x = 1$ and $x = 3$.`,
            steps: [
              'Set up the definite integral: $A = \\int_1^3 (x^2 + 1)\\,dx$.',
              'Integrate: $\\left[\\frac{x^3}{3} + x\\right]_1^3$.',
              'Evaluate at 3: $\\frac{27}{3} + 3 = 9 + 3 = 12$.',
              'Evaluate at 1: $\\frac{1}{3} + 1 = \\frac{4}{3}$. Subtract: $12 - \\frac{4}{3} = \\frac{32}{3} \\approx 10.67$.',
            ],
            answer: R`$\frac{32}{3}$ square units ($\approx 10.67$)`,
          },
        ],
        commonMistakes: [
          'Forgetting the constant of integration $+c$ in indefinite integrals.',
          'Differentiating $\\cos x$ as $\\sin x$ instead of $-\\sin x$.',
          'Ignoring negative areas when a curve lies below the $x$-axis; integrate separately or use symmetry.',
        ],
        examTips: [
          'Work in radians whenever differentiating or integrating trigonometric functions.',
          'For area questions, sketch the curves and identify which function is upper and which is lower before integrating.',
        ],
      },
      questions: [
        mcq('easy', R`What is $\frac{d}{dx}(\ln x)$?`, [R`$\frac{1}{x}$`, R`$\ln x$`, R`$x$`, R`$-\frac{1}{x}$`], 0, R`The derivative of $\ln x$ is $\frac{1}{x}$ for $x > 0$.`),
        structured('hard', R`Find the coordinates of the stationary points of $y = x^3 - 3x^2 - 9x + 5$ and classify each.`, R`$\frac{dy}{dx} = 3x^2 - 6x - 9 = 3(x^2 - 2x - 3) = 3(x-3)(x+1)$. Setting this to zero gives $x = 3$ or $x = -1$. When $x = 3$, $y = 27 - 27 - 27 + 5 = -22$; when $x = -1$, $y = -1 - 3 + 9 + 5 = 10$. $\frac{d^2y}{dx^2} = 6x - 6$. At $x = 3$, this is $12 > 0$, so $(3, -22)$ is a minimum. At $x = -1$, this is $-12 < 0$, so $(-1, 10)$ is a maximum.`, [
          ['Differentiates correctly', ['3x^2 - 6x - 9', '3x² - 6x - 9', '3(x-3)(x+1)']],
          ['Solves for x = 3 and x = -1', ['x = 3', 'x=3', 'x = -1', 'x=-1']],
          ['Finds y-values -22 and 10', ['-22', '10']],
          ['Second derivative 6x - 6', ['6x - 6', '6x-6']],
          ['Classifies maximum at (-1, 10) and minimum at (3, -22)', ['maximum', 'minimum']],
        ]),
      ],
    }),
  ],
};
