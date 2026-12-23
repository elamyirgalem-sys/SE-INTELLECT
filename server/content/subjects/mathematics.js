import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'mathematics',
  name: 'Mathematics',
  icon: 'Sigma',
  color: '#286B4B',
  tagline: 'Number, algebra, geometry and data',
  description:
    'Build fluency in algebraic techniques, geometric reasoning and statistical thinking, with worked examples that make every method explicit.',
  topics: [
    topic({
      slug: 'algebra',
      title: 'Algebra',
      summary: 'Manipulate expressions, factorise confidently and solve linear equations, simultaneous equations and inequalities.',
      estMinutes: 40,
      difficulty: 'Core',
      diagram: 'conceptMap',
      content: {
        overview: [
          'Algebra is the language of patterns and relationships. In examinations, algebraic fluency is rarely tested in isolation: it is the tool you use to simplify an expression before differentiating, to rearrange a formula before substituting, and to form an equation from a word problem.',
          'This topic brings together the manipulation skills that examiners expect to see written automatically: collecting like terms, expanding brackets, factorising, working with indices, and solving linear and simultaneous equations with a clear, logical layout.',
        ],
        keyPoints: [
          'Always show each step on a new line; marks are awarded for correct method even when a final slip occurs.',
          'Factorising is the reverse of expanding — check by expanding your answer mentally.',
          'When solving simultaneous equations, choose elimination when coefficients are close and substitution when one equation is already rearranged.',
          'Multiplying or dividing an inequality by a negative number reverses the inequality sign.',
        ],
        definitions: [
          { term: 'Expression', meaning: 'A combination of numbers, variables and operations with no equals sign, such as $3x^2 - 5x + 2$.' },
          { term: 'Equation', meaning: 'A statement that two expressions are equal; solving it means finding the value(s) of the variable that make it true.' },
          { term: 'Coefficient', meaning: 'The number multiplying a variable, for example $7$ in $7x$.' },
          { term: 'Identity', meaning: 'An equation true for every value of the variable, such as $(x+3)^2 \\equiv x^2 + 6x + 9$.' },
        ],
        formulas: [
          { name: 'Difference of two squares', latex: 'a^2 - b^2 = (a-b)(a+b)', note: 'Look for it whenever both terms are perfect squares separated by a minus sign.' },
          { name: 'Quadratic formula', latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', note: 'Works for every quadratic $ax^2 + bx + c = 0$ with $a \\neq 0$.' },
          { name: 'Laws of indices', latex: 'a^m \\times a^n = a^{m+n}, \\quad \\frac{a^m}{a^n} = a^{m-n}, \\quad (a^m)^n = a^{mn}', note: 'The same base is essential before applying the laws.' },
        ],
        workedExamples: [
          {
            title: 'Solving simultaneous equations by elimination',
            problem: R`Solve $3x + 2y = 16$ and $5x - 2y = 8$.`,
            steps: [
              'The $y$ coefficients are $+2$ and $-2$, so add the two equations to eliminate $y$: $(3x+5x) + (2y-2y) = 16 + 8$.',
              'This gives $8x = 24$, so $x = 3$.',
              'Substitute $x = 3$ into $3x + 2y = 16$: $9 + 2y = 16$, so $2y = 7$ and $y = 3.5$.',
              'Check in the second equation: $5(3) - 2(3.5) = 15 - 7 = 8$. Correct.',
            ],
            answer: '$x = 3,\\; y = 3.5$',
          },
          {
            title: 'Factorising and simplifying a rational expression',
            problem: R`Simplify $\frac{x^2 - 9}{x^2 + 6x + 9}$.`,
            steps: [
              'Factorise the numerator as a difference of two squares: $x^2 - 9 = (x-3)(x+3)$.',
              'Factorise the denominator as a perfect square: $x^2 + 6x + 9 = (x+3)^2$.',
              'Cancel the common factor $(x+3)$, noting that $x \\neq -3$: $\\frac{(x-3)(x+3)}{(x+3)(x+3)} = \\frac{x-3}{x+3}$.',
            ],
            answer: R`$\frac{x-3}{x+3}$, for $x \neq -3$`,
          },
        ],
        commonMistakes: [
          'Writing $(x+3)^2 = x^2 + 9$ — the middle term $6x$ is missing.',
          'Forgetting to reverse the inequality sign when multiplying or dividing by a negative number.',
          'Cancelling terms rather than factors: $\\frac{x+2}{x+4}$ cannot be simplified to $\\frac{2}{4}$.',
        ],
        examTips: [
          'If a question says “show that” or “hence”, the earlier part is almost always needed in the next part.',
          'When a quadratic does not factorise neatly, reach for the quadratic formula and leave surds in exact form unless told otherwise.',
        ],
      },
      questions: [
        mcq('easy', R`Simplify $2(3x - 4) - 3(x - 5)$.`, [R`$3x + 7$`, R`$3x - 23$`, R`$9x + 7$`, R`$3x - 7$`], 0, R`Expanding gives $6x - 8 - 3x + 15 = 3x + 7$. Take care with the $-3 \times -5 = +15$.`),
        short('medium', R`Solve the simultaneous equations $2x + 3y = 12$ and $x - y = 1$.`, R`From $x - y = 1$, $x = y + 1$. Substituting: $2(y+1) + 3y = 12$, so $5y = 10$ and $y = 2$. Hence $x = 3$.`, [
          ['Rearranges one equation to express one variable in terms of the other', ['x = y + 1', 'x=y+1', 'y = x - 1', 'y=x-1']],
          ['Substitutes correctly and solves for one variable', ['y = 2', 'y=2', 'x = 3', 'x=3']],
          ['States both values correctly', ['x = 3', 'x=3']],
        ]),
        structured('hard', R`(a) Factorise fully $2x^2 - 8$. (b) Hence solve $2x^2 - 8 = 0$.`, R`(a) $2x^2 - 8 = 2(x^2 - 4) = 2(x-2)(x+2)$. (b) $2(x-2)(x+2) = 0$, so $x = 2$ or $x = -2$.`, [
          ['Takes out the common factor 2', ['2(x', '2(x^2 - 4)', '2(x^2-4)']],
          ['Factorises the difference of two squares', ['(x - 2)(x + 2)', '(x-2)(x+2)', '(x+2)(x-2)']],
          ['Uses the factorised form to solve', ['x = 2', 'x=2', 'x = -2', 'x=-2']],
        ], R`A product is zero only when one of its factors is zero, so each bracket is set equal to zero separately.`),
      ],
    }),
    topic({
      slug: 'quadratic-equations',
      title: 'Quadratic Equations',
      summary: 'Solve quadratics by factorising, completing the square and using the formula, and connect roots to graphs.',
      estMinutes: 45,
      difficulty: 'Core',
      diagram: 'parabola',
      content: {
        overview: [
          'A quadratic equation has the form $ax^2 + bx + c = 0$ with $a \\neq 0$. Its graph is a parabola, and the solutions of the equation are exactly the $x$-intercepts of that parabola.',
          'Examiners reward efficient choice of method: factorising when the roots are simple, the formula when they are not, and completing the square when the question asks for the turning point or maximum or minimum value.',
        ],
        keyPoints: [
          'Rearrange every quadratic to $ax^2 + bx + c = 0$ before factorising or using the formula.',
          'The discriminant $b^2 - 4ac$ tells you how many real roots there are before you solve.',
          'Completing the square writes $ax^2 + bx + c$ as $a(x-h)^2 + k$, revealing the vertex $(h, k)$.',
          'If a quadratic is already factorised, set each factor equal to zero rather than expanding.',
        ],
        definitions: [
          { term: 'Root', meaning: 'A value of $x$ that makes the quadratic expression equal to zero; it is an $x$-intercept of the graph.' },
          { term: 'Discriminant', meaning: R`The quantity $b^2 - 4ac$: positive gives two distinct real roots, zero gives one repeated root, negative gives no real roots.` },
          { term: 'Turning point', meaning: 'The vertex of the parabola, where the gradient is zero and the function reaches its maximum or minimum value.' },
        ],
        formulas: [
          { name: 'Quadratic formula', latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', note: 'Substitute carefully, keeping the whole numerator over $2a$.' },
          { name: 'Completed square form', latex: 'ax^2 + bx + c = a\\left(x + \\frac{b}{2a}\\right)^2 + c - \\frac{b^2}{4a}', note: 'The vertex is at $\\left(-\\frac{b}{2a},\\; c - \\frac{b^2}{4a}\\right)$.' },
          { name: 'Discriminant', latex: '\\Delta = b^2 - 4ac', note: 'Used to determine the nature of the roots.' },
        ],
        workedExamples: [
          {
            title: 'Solving by completing the square',
            problem: R`Solve $x^2 - 6x + 4 = 0$, giving your answers in exact form.`,
            steps: [
              'Halve the coefficient of $x$: $-6 \\div 2 = -3$. Write $x^2 - 6x + 4 = (x-3)^2 - 9 + 4$.',
              'So $(x-3)^2 - 5 = 0$, which gives $(x-3)^2 = 5$.',
              'Take the square root of both sides: $x - 3 = \\pm\\sqrt{5}$.',
              'Hence $x = 3 \\pm \\sqrt{5}$. These are approximately $5.24$ and $0.76$ to 3 significant figures.',
            ],
            answer: R`$x = 3 + \sqrt{5}$ or $x = 3 - \sqrt{5}$`,
          },
          {
            title: 'Using the discriminant',
            problem: R`Find the values of $k$ for which $x^2 + kx + 9 = 0$ has a repeated root.`,
            steps: [
              'A repeated root occurs when the discriminant equals zero: $b^2 - 4ac = 0$.',
              'Here $a = 1$, $b = k$ and $c = 9$, so $k^2 - 4(1)(9) = 0$.',
              'Thus $k^2 = 36$, giving $k = 6$ or $k = -6$.',
            ],
            answer: R`$k = 6$ or $k = -6$`,
          },
        ],
        commonMistakes: [
          'Dividing only part of the numerator by $2a$ in the quadratic formula.',
          'Forgetting the $\\pm$ and losing one of the two roots.',
          'Assuming $x^2 = 9$ has only the solution $x = 3$; both $3$ and $-3$ are solutions.',
        ],
        examTips: [
          'When asked for answers “in exact form”, surds and fractions are expected — do not round.',
          'If a question asks for the maximum or minimum value, completing the square is usually faster than differentiating.',
        ],
      },
      questions: [
        mcq('easy', R`The quadratic equation $x^2 + 5x + 6 = 0$ has roots:`, [R`$2$ and $3$`, R`$-2$ and $-3$`, R`$1$ and $6$`, R`$-1$ and $-6$`], 1, R`Factorising gives $(x+2)(x+3)=0$, so $x=-2$ or $x=-3$.`),
        short('medium', R`Solve $2x^2 - 7x + 3 = 0$ by factorising.`, R`$2x^2 - 7x + 3 = (2x - 1)(x - 3) = 0$, so $x = \frac{1}{2}$ or $x = 3$.`, [
          ['Factorises correctly', ['(2x - 1)(x - 3)', '(2x-1)(x-3)', '(2x - 1)', '(2x-1)']],
          ['Solves for x = 1/2', ['x = 1/2', 'x=1/2', '0.5']],
          ['Solves for x = 3', ['x = 3', 'x=3']],
        ]),
        structured('hard', R`The equation $x^2 + (k-2)x + 4 = 0$ has two distinct real roots. Find the range of values of $k$.`, R`For two distinct real roots, $b^2 - 4ac > 0$. Here $(k-2)^2 - 16 > 0$, so $(k-2)^2 > 16$. Hence $k - 2 > 4$ or $k - 2 < -4$, giving $k > 6$ or $k < -2$.`, [
          ['States discriminant condition > 0', ['b^2 - 4ac > 0', 'discriminant > 0', '> 0', '>0']],
          ['Forms correct inequality in k', ['(k-2)^2 - 16 > 0', '(k - 2)^2 - 16 > 0', '(k-2)^2 > 16', '(k - 2)^2 > 16']],
          ['Solves the quadratic inequality', ['k > 6', 'k>6', 'k < -2', 'k<-2']],
        ]),
      ],
    }),
    topic({
      slug: 'functions',
      title: 'Functions',
      summary: 'Understand domain, range, composite functions and inverse functions, and connect them to graph transformations.',
      estMinutes: 40,
      difficulty: 'Core',
      diagram: 'conceptMap',
      content: {
        overview: [
          'A function is a rule that assigns exactly one output to each valid input. The set of allowed inputs is the domain, and the set of possible outputs is the range.',
          'Composite and inverse functions are examined every year. Work from the inside out for composites, and remember that an inverse function reverses the original rule only after you have checked the function is one-to-one.',
        ],
        keyPoints: [
          'For $fg(x)$, apply $g$ first and then $f$; in general $fg(x) \\neq gf(x)$.',
          'To find an inverse, write $y = f(x)$, swap $x$ and $y$, then rearrange to make $y$ the subject.',
          'The graph of $y = f^{-1}(x)$ is the reflection of $y = f(x)$ in the line $y = x$.',
          'State the domain of an inverse function: it is the range of the original function.',
        ],
        definitions: [
          { term: 'Domain', meaning: 'The set of all input values for which the function is defined.' },
          { term: 'Range', meaning: 'The set of all output values produced by the function for its given domain.' },
          { term: 'One-to-one function', meaning: 'A function in which different inputs always give different outputs; only one-to-one functions have inverses that are also functions.' },
        ],
        formulas: [
          { name: 'Composite function', latex: '(f \\circ g)(x) = f(g(x))', note: 'Apply $g$ first, then $f$.' },
          { name: 'Inverse relationship', latex: 'f^{-1}(f(x)) = x \\quad \\text{and} \\quad f(f^{-1}(x)) = x', note: 'Useful for checking an inverse.' },
          { name: 'Graph of an inverse', latex: 'y = f^{-1}(x) \\iff x = f(y)', note: 'Reflection in $y = x$ swaps coordinates.' },
        ],
        workedExamples: [
          {
            title: 'Finding a composite function',
            problem: R`Given $f(x) = 3x - 2$ and $g(x) = x^2 + 1$, find $fg(x)$ and $gf(x)$.`,
            steps: [
              'For $fg(x)$, substitute $g(x)$ into $f$: $fg(x) = f(x^2 + 1) = 3(x^2 + 1) - 2$.',
              'Simplify: $fg(x) = 3x^2 + 1$.',
              'For $gf(x)$, substitute $f(x)$ into $g$: $gf(x) = g(3x - 2) = (3x - 2)^2 + 1 = 9x^2 - 12x + 5$.',
              'The two results are different, confirming that the order matters.',
            ],
            answer: R`$fg(x) = 3x^2 + 1$ and $gf(x) = 9x^2 - 12x + 5$`,
          },
          {
            title: 'Finding an inverse function',
            problem: R`Find $f^{-1}(x)$ for $f(x) = \frac{2x + 1}{x - 3}$, $x \neq 3$.`,
            steps: [
              'Write $y = \\frac{2x+1}{x-3}$ and swap $x$ and $y$: $x = \\frac{2y+1}{y-3}$.',
              'Multiply by $y - 3$: $x(y - 3) = 2y + 1$, so $xy - 3x = 2y + 1$.',
              'Collect $y$ terms on one side: $xy - 2y = 3x + 1$, then factorise: $y(x - 2) = 3x + 1$.',
              'Divide by $x - 2$: $f^{-1}(x) = \\frac{3x+1}{x-2}$, $x \\neq 2$.',
            ],
            answer: R`$f^{-1}(x) = \frac{3x+1}{x-2}$ for $x \neq 2$`,
          },
        ],
        commonMistakes: [
          'Applying $f$ before $g$ when evaluating $fg(x)$ — always start with the function nearest the $x$.',
          'Giving $f^{-1}(x) = \\frac{1}{f(x)}$; the inverse is not the reciprocal.',
          'Forgetting to state restrictions such as $x \\neq 2$ for a fractional inverse.',
        ],
        examTips: [
          'If the domain is restricted, carry that restriction through to the range and the inverse.',
          'Use $f(f^{-1}(x)) = x$ as a quick check of any inverse you find.',
        ],
      },
      questions: [
        mcq('easy', R`If $f(x) = 2x + 5$, what is $f^{-1}(x)$?`, [R`$\frac{x-5}{2}$`, R`$\frac{1}{2x+5}$`, R`$2x - 5$`, R`$\frac{x+5}{2}$`], 0, R`Let $y = 2x + 5$. Swapping and rearranging: $x = 2y + 5$, so $y = \frac{x-5}{2}$.`),
        short('medium', R`Given $f(x) = x^2 - 3$ for $x \geq 0$ and $g(x) = 2x + 1$, find $gf(4)$.`, R`$f(4) = 4^2 - 3 = 13$. Then $g(13) = 2(13) + 1 = 27$.`, [
          ['Finds f(4) = 13', ['13']],
          ['Substitutes into g correctly', ['27']],
        ]),
        structured('hard', R`The function $f$ is defined by $f(x) = x^2 + 4x + 7$ for $x \geq -2$. Find the range of $f$ and explain why $f^{-1}$ exists.`, R`Completing the square: $f(x) = (x+2)^2 + 3$. Since $(x+2)^2 \geq 0$ for $x \geq -2$, the minimum value is 3, so the range is $f(x) \geq 3$. On the domain $x \geq -2$ the function is strictly increasing, so it is one-to-one and $f^{-1}$ exists.`, [
          ['Completes the square to (x+2)^2 + 3', ['(x+2)^2 + 3', '(x + 2)^2 + 3', '(x+2)^2+3']],
          ['States range f(x) ≥ 3', ['f(x) >= 3', 'f(x) ≥ 3', 'range is f(x)', 'minimum value is 3', 'y >= 3', 'y ≥ 3']],
          ['Explains strictly increasing / one-to-one on domain', ['increasing', 'one-to-one', 'one to one']],
        ]),
      ],
    }),
    topic({
      slug: 'sequences',
      title: 'Sequences',
      summary: 'Recognise arithmetic and geometric sequences, find nth terms and sums, and solve problems involving series.',
      estMinutes: 35,
      difficulty: 'Core',
      diagram: 'conceptMap',
      content: {
        overview: [
          'A sequence is an ordered list of numbers generated by a rule. The two families you must recognise instantly are arithmetic sequences, where you add a constant difference each time, and geometric sequences, where you multiply by a constant ratio.',
          'You need to move fluently between the term-to-term rule, the nth term and the sum of the first $n$ terms, and to use these to solve problems about savings, depreciation and patterns.',
        ],
        keyPoints: [
          'Arithmetic: common difference $d = u_{n+1} - u_n$; the nth term is linear in $n$.',
          'Geometric: common ratio $r = \\frac{u_{n+1}}{u_n}$; the nth term involves $r^{n-1}$.',
          'For an arithmetic series, the sum is the number of terms multiplied by the average of the first and last terms.',
          'A sequence can be defined by a recurrence relation such as $u_{n+1} = 2u_n + 3$.',
        ],
        definitions: [
          { term: 'Arithmetic progression', meaning: 'A sequence in which consecutive terms differ by a constant amount $d$.' },
          { term: 'Geometric progression', meaning: 'A sequence in which each term is obtained by multiplying the previous term by a constant ratio $r$.' },
          { term: 'Series', meaning: 'The sum of the terms of a sequence.' },
        ],
        formulas: [
          { name: 'Arithmetic nth term', latex: 'u_n = a + (n-1)d', note: '$a$ is the first term and $d$ the common difference.' },
          { name: 'Arithmetic sum', latex: 'S_n = \\frac{n}{2}\\left[2a + (n-1)d\\right] = \\frac{n}{2}(a + l)', note: '$l$ is the last term.' },
          { name: 'Geometric nth term and sum', latex: 'u_n = ar^{n-1}, \\qquad S_n = \\frac{a(1-r^n)}{1-r} \\;(r \\neq 1)', note: 'For $|r| < 1$, the sum to infinity is $S_\\infty = \\frac{a}{1-r}$.' },
        ],
        workedExamples: [
          {
            title: 'Finding the nth term and a sum',
            problem: R`The 4th term of an arithmetic sequence is 17 and the 9th term is 42. Find the first term, the common difference and the sum of the first 20 terms.`,
            steps: [
              'Using $u_n = a + (n-1)d$: $a + 3d = 17$ and $a + 8d = 42$.',
              'Subtracting gives $5d = 25$, so $d = 5$. Then $a + 15 = 17$, so $a = 2$.',
              'The 20th term is $u_{20} = 2 + 19(5) = 97$.',
              'The sum of the first 20 terms is $S_{20} = \\frac{20}{2}(2 + 97) = 10 \\times 99 = 990$.',
            ],
            answer: R`$a = 2$, $d = 5$, $S_{20} = 990$`,
          },
          {
            title: 'Sum to infinity of a geometric series',
            problem: R`A geometric series has first term 12 and common ratio $\frac{2}{3}$. Find the sum to infinity.`,
            steps: [
              'Check that $|r| < 1$: $\\left|\\frac{2}{3}\\right| < 1$, so the series converges.',
              'Use $S_\\infty = \\frac{a}{1-r} = \\frac{12}{1 - \\frac{2}{3}}$.',
              'Simplify the denominator: $1 - \\frac{2}{3} = \\frac{1}{3}$.',
              'So $S_\\infty = 12 \\div \\frac{1}{3} = 36$.',
            ],
            answer: '$36$',
          },
        ],
        commonMistakes: [
          'Using $ar^n$ instead of $ar^{n-1}$ for the nth term of a geometric sequence.',
          'Mixing up $d$ and $r$ when a sequence is neither arithmetic nor geometric.',
          'Applying the sum-to-infinity formula when $|r| \\geq 1$, where the series diverges.',
        ],
        examTips: [
          'When a word problem mentions a constant increase, model it as an arithmetic sequence; a constant percentage change is geometric.',
          'Write down the values of $a$ and $d$ or $r$ before substituting into formulas — it reduces errors.',
        ],
      },
      questions: [
        mcq('easy', R`What is the 10th term of the arithmetic sequence $5, 9, 13, \ldots$?`, [R`$37$`, R`$41$`, R`$45$`, R`$36$`], 1, R`Here $a = 5$ and $d = 4$, so $u_{10} = 5 + 9(4) = 41$.`),
        short('medium', R`Find the sum of the first 15 terms of the arithmetic series $3 + 7 + 11 + \cdots$.`, R`$a = 3$, $d = 4$, $n = 15$. $S_{15} = \frac{15}{2}[2(3) + 14(4)] = \frac{15}{2}(6 + 56) = \frac{15}{2} \times 62 = 465$.`, [
          ['Identifies a = 3 and d = 4', ['a = 3', 'a=3', 'd = 4', 'd=4']],
          ['Substitutes into arithmetic sum formula', ['15/2', '7.5', '2(3)', '14(4)', '62']],
          ['Correct sum 465', ['465']],
        ]),
        structured('hard', R`A geometric sequence has third term 12 and fifth term 27. Find the possible values of the common ratio and the first term.`, R`$u_3 = ar^2 = 12$ and $u_5 = ar^4 = 27$. Dividing gives $r^2 = \frac{27}{12} = \frac{9}{4}$, so $r = \pm \frac{3}{2}$. Since $ar^2 = 12$ and $r^2 = \frac{9}{4}$, $a = 12 \div \frac{9}{4} = \frac{16}{3}$.`, [
          ['Forms equations ar^2 = 12 and ar^4 = 27', ['ar^2 = 12', 'ar^4 = 27', 'ar² = 12']],
          ['Divides to find r^2 = 9/4', ['r^2 = 9/4', 'r² = 9/4', '9/4']],
          ['States both ratios r = ±3/2', ['3/2', '1.5']],
          ['Finds first term 16/3', ['16/3', '5.33']],
        ]),
      ],
    }),
    topic({
      slug: 'geometry',
      title: 'Geometry',
      summary: 'Reason with angles, triangles, circles and transformations, and write rigorous geometric proofs.',
      estMinutes: 40,
      difficulty: 'Core',
      diagram: 'conceptMap',
      content: {
        overview: [
          'Geometry questions test reasoning as much as recall. You are expected to quote the reason for every angle you find — for example “angles on a straight line” or “alternate segment theorem”.',
          'This topic covers angle properties, congruent and similar triangles, circle theorems, mensuration and transformations. Always mark unknown angles on the diagram and look for the theorem that links them.',
        ],
        keyPoints: [
          'Give a reason for every numerical angle you calculate; unexplained answers often lose a mark.',
          'Similar shapes have equal corresponding angles and proportional sides; scale factors apply to lengths, areas and volumes differently.',
          'Circle theorems must be quoted by name or clear description.',
          'For transformations, describe the type fully: translation needs a vector, enlargement needs a centre and scale factor.',
        ],
        definitions: [
          { term: 'Congruent', meaning: 'Exactly the same shape and size; corresponding sides and angles are equal.' },
          { term: 'Similar', meaning: 'Same shape but not necessarily the same size; corresponding angles are equal and corresponding sides are in the same ratio.' },
          { term: 'Subtended angle', meaning: 'An angle formed at a point by two lines meeting the endpoints of an arc.' },
        ],
        formulas: [
          { name: 'Area and circumference of a circle', latex: 'A = \\pi r^2, \\qquad C = 2\\pi r', note: 'Use the radius, not the diameter, in these formulas.' },
          { name: 'Pythagoras’ theorem', latex: 'a^2 + b^2 = c^2', note: '$c$ is the hypotenuse, opposite the right angle.' },
          { name: 'Area scale factor', latex: '\\text{Area factor} = k^2, \\qquad \\text{Volume factor} = k^3', note: 'For a length scale factor $k$.' },
        ],
        workedExamples: [
          {
            title: 'Using the alternate segment theorem',
            problem: R`A, B and C lie on a circle. The tangent at A meets line AB at $64^\circ$. Given that angle ACB is subtended by chord AB, find angle ACB.`,
            steps: [
              'The angle between tangent at $A$ and chord $AB$ is $64^\\circ$.',
              'By the alternate segment theorem, the angle in the alternate segment subtended by $AB$ is equal to the tangent–chord angle.',
              'That angle is $\\angle ACB$, so $\\angle ACB = 64^\\circ$.',
            ],
            answer: R`$\angle ACB = 64^\circ$`,
          },
          {
            title: 'Similar triangles and area scale factor',
            problem: R`Two triangles are similar. Their corresponding sides are in the ratio $3:5$. The area of the smaller triangle is $27\\text{ cm}^2$. Find the area of the larger triangle.`,
            steps: [
              'The length scale factor from small to large is $k = \\frac{5}{3}$.',
              'The area scale factor is $k^2 = \\left(\\frac{5}{3}\\right)^2 = \\frac{25}{9}$.',
              'Area of larger triangle $= 27 \\times \\frac{25}{9} = 3 \\times 25 = 75\\text{ cm}^2$.',
            ],
            answer: R`$75\\text{ cm}^2$`,
          },
        ],
        commonMistakes: [
          'Using the diameter in place of the radius in $\\pi r^2$ or $2\\pi r$.',
          'Assuming a shape is similar because it “looks the same” without checking corresponding angles.',
          'Giving a numerical angle with no reason — always write the geometric justification.',
        ],
        examTips: [
          'Draw a clean diagram and mark every angle you know; geometry becomes much easier when the information is on the page.',
          'If two triangles share an angle and have another pair of equal angles, look for AA similarity.',
        ],
      },
      questions: [
        mcq('easy', R`The angles of a triangle are in the ratio $2:3:4$. What is the size of the largest angle?`, [R`$60^\circ$`, R`$70^\circ$`, R`$80^\circ$`, R`$90^\circ$`], 2, R`Angles in a triangle sum to $180^\circ$. There are $2+3+4=9$ parts, so one part is $20^\circ$; the largest angle is $4 \times 20^\circ = 80^\circ$.`),
        short('medium', R`A circular sector has radius $9\text{ cm}$ and angle $70^\circ$. Calculate its arc length, giving your answer to 3 significant figures.`, R`Arc length $= \frac{\theta}{360} \times 2\pi r = \frac{70}{360} \times 2\pi(9) = \frac{7}{36} \times 18\pi = 3.5\pi \approx 11.0\text{ cm}$ (3 s.f.).`, [
          ['Uses arc length formula θ/360 × 2πr', ['θ/360', '70/360', '2πr', '2π(9)', '2 pi r']],
          ['Substitutes correctly', ['3.5π', '3.5 pi', '10.99', '11.0']],
          ['Rounds to 3 significant figures', ['11.0', '11.0 cm', '10.99']],
        ]),
        structured('hard', R`In a circle, $O$ is the centre and $A$, $B$ are points on the circumference. Angle $AOB = 128^\circ$. Find angle $ACB$ where $C$ is on the major arc, and explain your reasoning.`, R`Angle at the centre is twice the angle at the circumference subtended by the same arc. So angle $ACB = \frac{128^\circ}{2} = 64^\circ$.`, [
          ['States angle at centre is twice angle at circumference', ['twice', '2 ×', '2 x', 'centre']],
          ['Calculates 64°', ['64']],
          ['Refers to same arc AB', ['same arc', 'arc AB', 'subtended']],
        ]),
      ],
    }),
    topic({
      slug: 'trigonometry',
      title: 'Trigonometry',
      summary: 'Use sine, cosine and tangent in right-angled and non-right-angled triangles, and solve trigonometric equations.',
      estMinutes: 45,
      difficulty: 'Core',
      diagram: 'triangle',
      content: {
        overview: [
          'Trigonometry connects angles and side lengths in triangles. Start with SOHCAHTOA for right-angled triangles, then extend to the sine rule, cosine rule and area formula for any triangle.',
          'You must also interpret trigonometric graphs and solve equations such as $\\sin x = 0.6$ over a given interval, giving all solutions within the range.',
        ],
        keyPoints: [
          'Label the sides relative to the angle: opposite, adjacent and hypotenuse.',
          'Use the sine rule when you know a matching side–angle pair; use the cosine rule for SAS or SSS.',
          'Remember the exact values for $30^\\circ$, $45^\\circ$ and $60^\\circ$.',
          'When solving $\\sin x = k$, find the principal value and use the symmetry of the graph to find other solutions in the interval.',
        ],
        definitions: [
          { term: 'Hypotenuse', meaning: 'The longest side of a right-angled triangle, opposite the right angle.' },
          { term: 'Angle of elevation', meaning: 'The angle between the horizontal and a line of sight looking upwards.' },
          { term: 'Period', meaning: 'The interval over which a trigonometric graph repeats; $180^\\circ$ for $\\tan x$ and $360^\\circ$ for $\\sin x$ and $\\cos x$.' },
        ],
        formulas: [
          { name: 'Right-angled ratios', latex: '\\sin\\theta = \\frac{\\text{opp}}{\\text{hyp}}, \\quad \\cos\\theta = \\frac{\\text{adj}}{\\text{hyp}}, \\quad \\tan\\theta = \\frac{\\text{opp}}{\\text{adj}}', note: 'SOHCAHTOA.' },
          { name: 'Sine and cosine rules', latex: '\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}', note: R`$a^2 = b^2 + c^2 - 2bc\cos A$ is the cosine rule.` },
          { name: 'Area of a triangle', latex: '\\text{Area} = \\frac{1}{2}ab\\sin C', note: 'Use any two sides and the included angle.' },
        ],
        workedExamples: [
          {
            title: 'Using the cosine rule',
            problem: R`In triangle $ABC$, $b = 7\text{ cm}$, $c = 10\text{ cm}$ and angle $A = 65^\circ$. Find side $a$ to 3 significant figures.`,
            steps: [
              'Use the cosine rule: $a^2 = b^2 + c^2 - 2bc\\cos A$.',
              'Substitute: $a^2 = 7^2 + 10^2 - 2(7)(10)\\cos 65^\\circ$.',
              'Evaluate: $a^2 = 49 + 100 - 140(0.4226) \\approx 89.83$.',
              'Take the positive square root: $a \\approx 9.48\\text{ cm}$ (3 s.f.).',
            ],
            answer: R`$a \approx 9.48\text{ cm}$`,
          },
          {
            title: 'Solving a trigonometric equation',
            problem: R`Solve $2\sin x = 1$ for $0^\circ \leq x \leq 360^\circ$.`,
            steps: [
              'Rearrange: $\\sin x = 0.5$.',
              'The principal value is $x = 30^\\circ$.',
              'Sine is also positive in the second quadrant; the symmetric solution is $180^\\circ - 30^\\circ = 150^\\circ$.',
              'No other solutions lie in the interval, so $x = 30^\\circ$ or $150^\\circ$.',
            ],
            answer: R`$x = 30^\circ$ or $x = 150^\circ$`,
          },
        ],
        commonMistakes: [
          'Using the sine rule when the known angle is not opposite a known side.',
          'Forgetting the second solution when solving $\\sin x = k$ or $\\cos x = k$ in a full turn.',
          'Working in radians when the question specifies degrees, or vice versa.',
        ],
        examTips: [
          'Always check whether your calculator is in degree or radian mode before starting.',
          'For 3D trigonometry, identify a right-angled triangle inside the solid and redraw it flat.',
        ],
      },
      questions: [
        mcq('easy', R`In a right-angled triangle, the side opposite angle $\theta$ is 6 cm and the hypotenuse is 10 cm. What is $\sin\theta$?`, [R`$0.6$`, R`$0.8$`, R`$0.75$`, R`$1.67$`], 0, R`$\sin\theta = \frac{\text{opposite}}{\text{hypotenuse}} = \frac{6}{10} = 0.6$.`),
        short('medium', R`Find the area of triangle $ABC$ where $a = 8\text{ cm}$, $b = 11\text{ cm}$ and angle $C = 40^\circ$. Give your answer to 3 significant figures.`, R`Area $= \frac{1}{2}ab\sin C = \frac{1}{2}(8)(11)\sin 40^\circ = 44\sin 40^\circ \approx 28.3\text{ cm}^2$ (3 s.f.).`, [
          ['Uses area = 1/2 ab sin C', ['1/2', '0.5', 'ab sin', 'sin 40']],
          ['Substitutes 8 and 11', ['44', '8)(11', '8 × 11']],
          ['Correct area 28.3', ['28.3']],
        ]),
        structured('hard', R`Solve $\cos x = -0.5$ for $0^\circ \leq x \leq 360^\circ$, showing how you use the symmetry of the cosine graph.`, R`The acute reference angle is $\cos^{-1}(0.5) = 60^\circ$. Cosine is negative in the second and third quadrants. In the second quadrant $x = 180^\circ - 60^\circ = 120^\circ$; in the third quadrant $x = 180^\circ + 60^\circ = 240^\circ$.`, [
          ['Finds reference angle 60°', ['60']],
          ['Uses second quadrant to get 120°', ['120']],
          ['Uses third quadrant to get 240°', ['240']],
        ]),
      ],
    }),
    topic({
      slug: 'statistics',
      title: 'Statistics',
      summary: 'Summarise and compare data using averages, spread, cumulative frequency graphs and the normal distribution.',
      estMinutes: 40,
      difficulty: 'Core',
      diagram: 'normal',
      content: {
        overview: [
          'Statistics is about describing data clearly and making comparisons. You need to calculate averages and measures of spread accurately, choose the most appropriate measure, and interpret what the numbers mean in context.',
          'For grouped data, use midpoints and cumulative frequency curves; for a normal distribution, use the symmetry about the mean to find probabilities and values.',
        ],
        keyPoints: [
          'Mean uses every value but is affected by outliers; median is resistant to outliers; mode is useful for categorical data.',
          'Standard deviation measures spread around the mean — always interpret it alongside the mean.',
          'On a cumulative frequency graph, the median is at $n/2$, quartiles at $n/4$ and $3n/4$, and the interquartile range is $Q_3 - Q_1$.',
          'For a normal distribution, roughly 68% of values lie within one standard deviation of the mean and 95% within two.',
        ],
        definitions: [
          { term: 'Median', meaning: 'The middle value when data are arranged in order; for an even number of values, the mean of the two middle values.' },
          { term: 'Interquartile range', meaning: R`The difference between the upper and lower quartiles, $Q_3 - Q_1$; it measures the spread of the middle 50% of data.` },
          { term: 'Standard deviation', meaning: 'A measure of how far values are spread from the mean, in the same units as the data.' },
        ],
        formulas: [
          { name: 'Mean of a frequency distribution', latex: '\\bar{x} = \\frac{\\sum fx}{\\sum f}', note: 'For grouped data, $x$ is the midpoint of each class.' },
          { name: 'Standard deviation (population)', latex: '\\sigma = \\sqrt{\\frac{\\sum fx^2}{\\sum f} - \\bar{x}^2}', note: 'Square the midpoints before multiplying by frequencies.' },
          { name: 'Normal distribution symmetry', latex: 'P(X < \\mu - a) = P(X > \\mu + a)', note: 'The distribution is symmetric about the mean $\\mu$.' },
        ],
        workedExamples: [
          {
            title: 'Mean and standard deviation from a frequency table',
            problem: R`The values $2, 4, 6, 8$ occur with frequencies $1, 3, 4, 2$ respectively. Find the mean and standard deviation.`,
            steps: [
              '$\\sum f = 1 + 3 + 4 + 2 = 10$.',
              '$\\sum fx = 1(2) + 3(4) + 4(6) + 2(8) = 2 + 12 + 24 + 16 = 54$, so $\\bar{x} = 5.4$.',
              '$\\sum fx^2 = 1(4) + 3(16) + 4(36) + 2(64) = 4 + 48 + 144 + 128 = 324$.',
              '$\\sigma = \\sqrt{\\frac{324}{10} - 5.4^2} = \\sqrt{32.4 - 29.16} = \\sqrt{3.24} = 1.8$.',
            ],
            answer: R`Mean $= 5.4$, standard deviation $= 1.8$`,
          },
          {
            title: 'Using the normal distribution',
            problem: R`The masses of apples are normally distributed with mean $150\text{ g}$ and standard deviation $12\text{ g}$. Estimate the percentage of apples with masses between $138\text{ g}$ and $162\text{ g}$.`,
            steps: [
              'The interval $138$ to $162$ is $\\mu - \\sigma$ to $\\mu + \\sigma$.',
              'For a normal distribution, approximately 68% of values lie within one standard deviation of the mean.',
              'So about 68% of apples have masses in this range.',
            ],
            answer: 'Approximately $68\\%$',
          },
        ],
        commonMistakes: [
          'Using class limits instead of midpoints when estimating the mean of grouped data.',
          'Forgetting to take the square root when calculating standard deviation from variance.',
          'Reading the median from the wrong axis on a cumulative frequency graph.',
        ],
        examTips: [
          'When comparing two distributions, compare both an average and a measure of spread, and relate the comparison to the context.',
          'Show your table headings ($x$, $f$, $fx$, $fx^2$) — method marks are available even if arithmetic slips.',
        ],
      },
      questions: [
        mcq('easy', R`Find the median of $4, 9, 2, 7, 5, 8$.`, [R`$5.5$`, R`$6$`, R`$5$`, R`$7$`], 1, R`In order the data are $2, 4, 5, 7, 8, 9$. The two middle values are $5$ and $7$, so the median is $\frac{5+7}{2} = 6$.`),
        short('medium', R`The mean of five numbers is 12. Four of the numbers are 8, 11, 14 and 15. Find the fifth number.`, R`Total of five numbers $= 5 \times 12 = 60$. Sum of the four known numbers $= 8 + 11 + 14 + 15 = 48$. Fifth number $= 60 - 48 = 12$.`, [
          ['Multiplies mean by 5 to get total 60', ['60']],
          ['Adds known numbers to get 48', ['48']],
          ['Finds fifth number 12', ['12']],
        ]),
        structured('hard', R`The times, in minutes, taken by 40 students to complete a test are summarised by $Q_1 = 18$, median $= 25$ and $Q_3 = 34$. (a) Find the interquartile range. (b) An outlier is defined as a value below $Q_1 - 1.5 \times \text{IQR}$ or above $Q_3 + 1.5 \times \text{IQR}$. Find the limits for outliers.`, R`(a) IQR $= Q_3 - Q_1 = 34 - 18 = 16$ minutes. (b) $1.5 \times 16 = 24$. Lower limit $= 18 - 24 = -6$; upper limit $= 34 + 24 = 58$. So outliers are times below $-6$ minutes or above $58$ minutes; in practice only times above 58 minutes can occur.`, [
          ['Calculates IQR = 16', ['16']],
          ['Calculates 1.5 × IQR = 24', ['24']],
          ['Finds upper limit 58', ['58']],
          ['Finds lower limit -6 and interprets', ['-6', 'negative']],
        ]),
      ],
    }),
    topic({
      slug: 'probability',
      title: 'Probability',
      summary: 'Use probability rules, tree diagrams and Venn diagrams to solve single and combined events problems.',
      estMinutes: 35,
      difficulty: 'Core',
      diagram: 'conceptMap',
      content: {
        overview: [
          'Probability measures how likely an event is, on a scale from 0 to 1. Examiners expect you to combine events using the addition and multiplication rules, and to represent multi-stage experiments with tree diagrams.',
          'Read the question carefully for the words “and”, “or”, “given that” and “without replacement” — each changes the calculation.',
        ],
        keyPoints: [
          'For independent events, $P(A \\text{ and } B) = P(A) \\times P(B)$.',
          'For mutually exclusive events, $P(A \\text{ or } B) = P(A) + P(B)$.',
          'On a tree diagram, multiply along branches and add between branches.',
          '“Without replacement” means the denominator and numerator change after each selection.',
        ],
        definitions: [
          { term: 'Sample space', meaning: 'The set of all possible outcomes of an experiment.' },
          { term: 'Mutually exclusive events', meaning: 'Events that cannot happen at the same time; their intersection is empty.' },
          { term: 'Conditional probability', meaning: R`The probability of an event given that another event has already occurred, written $P(A \mid B)$.` },
        ],
        formulas: [
          { name: 'Addition rule', latex: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)', note: 'For mutually exclusive events, $P(A \\cap B) = 0$.' },
          { name: 'Multiplication rule', latex: 'P(A \\cap B) = P(A) \\times P(B \\mid A)', note: 'For independent events this simplifies to $P(A)P(B)$.' },
          { name: 'Conditional probability', latex: 'P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}', note: 'Requires $P(B) > 0$.' },
        ],
        workedExamples: [
          {
            title: 'Probability without replacement',
            problem: R`A bag contains 4 red and 6 blue counters. Two counters are taken at random without replacement. Find the probability that both are red.`,
            steps: [
              'First counter red: $\\frac{4}{10}$.',
              'Given the first was red, 3 red and 6 blue remain, so second red: $\\frac{3}{9}$.',
              'Multiply along the branch: $\\frac{4}{10} \\times \\frac{3}{9} = \\frac{12}{90} = \\frac{2}{15}$.',
            ],
            answer: R`$\frac{2}{15}$`,
          },
          {
            title: 'Using a Venn diagram',
            problem: R`In a class of 30 students, 18 play football, 15 play basketball and 8 play both. A student is chosen at random. Find the probability that the student plays football or basketball.`,
            steps: [
              'Use $P(F \\cup B) = P(F) + P(B) - P(F \\cap B)$ with counts: $18 + 15 - 8 = 25$.',
              'So 25 of the 30 students play at least one sport.',
              'Probability $= \\frac{25}{30} = \\frac{5}{6}$.',
            ],
            answer: R`$\frac{5}{6}$`,
          },
        ],
        commonMistakes: [
          'Adding probabilities for events joined by “and” instead of multiplying.',
          'Forgetting to subtract the overlap when using $P(A) + P(B)$ for events that are not mutually exclusive.',
          'Keeping the same denominator after a counter is removed “without replacement”.',
        ],
        examTips: [
          'Draw a tree diagram for any problem with two or more stages, even if it is not explicitly required.',
          'Check that all probabilities on a set of branches sum to 1.',
        ],
      },
      questions: [
        mcq('easy', R`A fair six-sided die is rolled once. What is the probability of rolling a prime number?`, [R`$\frac{1}{3}$`, R`$\frac{1}{2}$`, R`$\frac{2}{3}$`, R`$\frac{1}{6}$`], 1, R`The prime outcomes are $2, 3$ and $5$, so the probability is $\frac{3}{6} = \frac{1}{2}$.`),
        short('medium', R`Two fair coins are tossed. Find the probability of getting at least one head.`, R`The sample space is $HH, HT, TH, TT$. At least one head occurs in $HH, HT, TH$, so the probability is $\frac{3}{4}$.`, [
          ['Lists or considers all four outcomes', ['HH', 'HT', 'TH', 'TT', '4']],
          ['Identifies 3 favourable outcomes', ['3']],
          ['Gives probability 3/4', ['3/4', '0.75']],
        ]),
        structured('hard', R`Events $A$ and $B$ are independent with $P(A) = 0.4$ and $P(B) = 0.7$. Find (a) $P(A \cap B)$, (b) $P(A \cup B)$, (c) $P(A \mid B)$.`, R`(a) Since independent, $P(A \cap B) = 0.4 \times 0.7 = 0.28$. (b) $P(A \cup B) = P(A) + P(B) - P(A \cap B) = 0.4 + 0.7 - 0.28 = 0.82$. (c) For independent events, $P(A \mid B) = P(A) = 0.4$.`, [
          ['(a) Multiplies probabilities to get 0.28', ['0.28']],
          ['(b) Uses addition rule', ['0.4 + 0.7', '0.82']],
          ['(c) States 0.4 because independent', ['0.4']],
        ]),
      ],
    }),
    topic({
      slug: 'vectors',
      title: 'Vectors',
      summary: 'Work with vector notation, magnitude, position vectors and geometric proofs in two dimensions.',
      estMinutes: 40,
      difficulty: 'Extended',
      diagram: 'vector',
      content: {
        overview: [
          'A vector has both magnitude and direction. In two dimensions it can be written as a column vector $\\begin{pmatrix} x \\\\ y \\end{pmatrix}$ or in terms of unit vectors $\\mathbf{i}$ and $\\mathbf{j}$.',
          'Geometric vector questions require you to travel along a path, combine vectors and use the fact that parallel vectors are scalar multiples of one another.',
        ],
        keyPoints: [
          'Two vectors are equal only if both components are equal.',
          'The magnitude of $\\begin{pmatrix} x \\\\ y \\end{pmatrix}$ is $\\sqrt{x^2 + y^2}$.',
          'Position vector $\\overrightarrow{AB} = \\overrightarrow{OB} - \\overrightarrow{OA}$.',
          'If points $A$, $B$ and $C$ are collinear, then $\\overrightarrow{AB}$ and $\\overrightarrow{AC}$ are parallel, so one is a scalar multiple of the other and they share a point.',
        ],
        definitions: [
          { term: 'Position vector', meaning: 'The vector from the origin to a point, written $\\overrightarrow{OP}$.' },
          { term: 'Magnitude', meaning: 'The length of a vector, denoted $|\\mathbf{a}|$.' },
          { term: 'Collinear points', meaning: 'Points that lie on the same straight line.' },
        ],
        formulas: [
          { name: 'Magnitude of a 2D vector', latex: '\\left|\\begin{pmatrix} x \\\\ y \\end{pmatrix}\\right| = \\sqrt{x^2 + y^2}', note: 'Always give the positive square root.' },
          { name: 'Vector between two points', latex: '\\overrightarrow{AB} = \\mathbf{b} - \\mathbf{a}', note: 'Where $\\mathbf{a}$ and $\\mathbf{b}$ are position vectors of $A$ and $B$.' },
          { name: 'Unit vector', latex: '\\hat{\\mathbf{a}} = \\frac{\\mathbf{a}}{|\\mathbf{a}|}', note: 'Has magnitude 1 and the same direction as $\\mathbf{a}$.' },
        ],
        workedExamples: [
          {
            title: 'Proving three points are collinear',
            problem: R`In triangle $OAB$, $\overrightarrow{OA} = \mathbf{a}$ and $\overrightarrow{OB} = \mathbf{b}$. $M$ is the midpoint of $AB$ and $N$ is the point such that $\overrightarrow{ON} = \frac{3}{4}\mathbf{a} + \frac{3}{4}\mathbf{b}$. Show that $O$, $M$ and $N$ are collinear.`,
            steps: [
              'The midpoint $M$ of $AB$ has position vector $\\overrightarrow{OM} = \\frac{1}{2}(\\mathbf{a} + \\mathbf{b}) = \\frac{1}{2}\\mathbf{a} + \\frac{1}{2}\\mathbf{b}$.',
              'Compare $\\overrightarrow{ON}$ with $\\overrightarrow{OM}$: $\\overrightarrow{ON} = \\frac{3}{4}\\mathbf{a} + \\frac{3}{4}\\mathbf{b} = \\frac{3}{2}\\left(\\frac{1}{2}\\mathbf{a} + \\frac{1}{2}\\mathbf{b}\\right)$.',
              'Therefore $\\overrightarrow{ON} = \\frac{3}{2}\\,\\overrightarrow{OM}$. The vectors are parallel and share the common point $O$.',
              'Hence $O$, $M$ and $N$ lie on the same straight line; $N$ is beyond $M$ on the ray $OM$.',
            ],
            answer: R`$\overrightarrow{ON} = \frac{3}{2}\overrightarrow{OM}$, so $O$, $M$ and $N$ are collinear.`,
          },
          {
            title: 'Finding a magnitude and unit vector',
            problem: R`Given $\mathbf{p} = 3\mathbf{i} - 4\mathbf{j}$, find $|\mathbf{p}|$ and the unit vector in the direction of $\mathbf{p}$.`,
            steps: [
              'Magnitude: $|\\mathbf{p}| = \\sqrt{3^2 + (-4)^2} = \\sqrt{9 + 16} = 5$.',
              'Unit vector: $\\hat{\\mathbf{p}} = \\frac{\\mathbf{p}}{|\\mathbf{p}|} = \\frac{1}{5}(3\\mathbf{i} - 4\\mathbf{j})$.',
              'So $\\hat{\\mathbf{p}} = 0.6\\mathbf{i} - 0.8\\mathbf{j}$.',
            ],
            answer: R`$|\mathbf{p}| = 5$ and $\hat{\mathbf{p}} = 0.6\mathbf{i} - 0.8\mathbf{j}$`,
          },
        ],
        commonMistakes: [
          'Adding position vectors when you need the vector between two points: use $\\overrightarrow{AB} = \\mathbf{b} - \\mathbf{a}$.',
          'Forgetting the negative sign when a vector points in the opposite direction.',
          'Claiming vectors are equal when only their magnitudes match — direction matters too.',
        ],
        examTips: [
          'For geometric proofs, express every vector in terms of two base vectors and look for a common factor.',
          'If two vectors are parallel, write one as $k$ times the other and compare components to find $k$.',
        ],
      },
      questions: [
        mcq('easy', R`What is the magnitude of the vector $\begin{pmatrix} 6 \\ -8 \end{pmatrix}$?`, [R`$10$`, R`$14$`, R`$2$`, R`$100$`], 0, R`Magnitude $= \sqrt{6^2 + (-8)^2} = \sqrt{36 + 64} = \sqrt{100} = 10$.`),
        short('medium', R`Given $\overrightarrow{OA} = \begin{pmatrix} 2 \\ 5 \end{pmatrix}$ and $\overrightarrow{OB} = \begin{pmatrix} 7 \\ 1 \end{pmatrix}$, find $\overrightarrow{AB}$ and its magnitude.`, R`$\overrightarrow{AB} = \mathbf{b} - \mathbf{a} = \begin{pmatrix} 7-2 \\ 1-5 \end{pmatrix} = \begin{pmatrix} 5 \\ -4 \end{pmatrix}$. Magnitude $= \sqrt{5^2 + (-4)^2} = \sqrt{41} \approx 6.40$.`, [
          ['Subtracts position vectors correctly', ['(5', '5 \\', '5, -4', '5 -4']],
          ['Forms magnitude expression √(25+16)', ['√41', 'sqrt(41)', '25 + 16', '25+16']],
          ['Gives magnitude 6.40', ['6.40', '6.4']],
        ]),
        structured('hard', R`Points $A$ and $B$ have position vectors $\mathbf{a} = 2\mathbf{i} + \mathbf{j}$ and $\mathbf{b} = 5\mathbf{i} + 7\mathbf{j}$. Point $C$ lies on $AB$ such that $AC:CB = 1:2$. Find the position vector of $C$.`, R`$\overrightarrow{AC} = \frac{1}{3}\overrightarrow{AB} = \frac{1}{3}(\mathbf{b} - \mathbf{a}) = \frac{1}{3}(3\mathbf{i} + 6\mathbf{j}) = \mathbf{i} + 2\mathbf{j}$. Then $\overrightarrow{OC} = \mathbf{a} + \overrightarrow{AC} = (2\mathbf{i} + \mathbf{j}) + (\mathbf{i} + 2\mathbf{j}) = 3\mathbf{i} + 3\mathbf{j}$.`, [
          ['Finds AB = 3i + 6j', ['3i + 6j', '3i+6j']],
          ['Takes one third for AC', ['i + 2j', 'i+2j', '1/3']],
          ['Adds OA to AC', ['3i + 3j', '3i+3j', '(3, 3)', '(3,3)']],
        ]),
      ],
    }),
    topic({
      slug: 'differentiation',
      title: 'Differentiation',
      summary: 'Find gradients, tangents and normals, locate stationary points and use calculus to solve optimisation problems.',
      estMinutes: 45,
      difficulty: 'Extended',
      diagram: 'tangent',
      content: {
        overview: [
          'Differentiation gives the gradient function, or derivative, of a curve. It tells you how fast $y$ changes as $x$ changes and is the key tool for finding tangents, normals and stationary points.',
          'At a stationary point the gradient is zero. The second derivative helps classify each stationary point as a maximum, minimum or point of inflexion.',
        ],
        keyPoints: [
          'Differentiate term by term: multiply by the power, then subtract one from the power.',
          'The gradient of the tangent at $x = a$ is $f\'(a)$; the normal is perpendicular to the tangent.',
          'At stationary points, $\\frac{dy}{dx} = 0$; solve this to find their $x$-coordinates.',
          'If $\\frac{d^2y}{dx^2} < 0$ the point is a maximum; if $\\frac{d^2y}{dx^2} > 0$ it is a minimum.',
        ],
        definitions: [
          { term: 'Derivative', meaning: 'The gradient function $\\frac{dy}{dx}$, giving the gradient of the curve at any point.' },
          { term: 'Stationary point', meaning: 'A point on a curve where the gradient is zero.' },
          { term: 'Normal', meaning: 'The line perpendicular to the tangent at a point on a curve.' },
        ],
        formulas: [
          { name: 'Power rule', latex: 'y = ax^n \\implies \\frac{dy}{dx} = anx^{n-1}', note: 'Works for all real $n$, including negative and fractional powers.' },
          { name: 'Tangent and normal gradients', latex: 'm_{\\text{tan}} = \\frac{dy}{dx}, \\qquad m_{\\text{normal}} = -\\frac{1}{m_{\\text{tan}}}', note: 'Perpendicular gradients multiply to $-1$.' },
          { name: 'Second derivative test', latex: '\\frac{d^2y}{dx^2} < 0 \\Rightarrow \\text{maximum}, \\qquad \\frac{d^2y}{dx^2} > 0 \\Rightarrow \\text{minimum}', note: 'Evaluate at the stationary point.' },
        ],
        workedExamples: [
          {
            title: 'Finding the equation of a tangent',
            problem: R`Find the equation of the tangent to the curve $y = x^3 - 4x + 1$ at the point where $x = 2$.`,
            steps: [
              'Find the $y$-coordinate: $y = 2^3 - 4(2) + 1 = 8 - 8 + 1 = 1$. The point is $(2, 1)$.',
              'Differentiate: $\\frac{dy}{dx} = 3x^2 - 4$.',
              'At $x = 2$, the gradient is $3(2)^2 - 4 = 12 - 4 = 8$.',
              'Use $y - y_1 = m(x - x_1)$: $y - 1 = 8(x - 2)$, so $y = 8x - 15$.',
            ],
            answer: R`$y = 8x - 15$`,
          },
          {
            title: 'Classifying stationary points',
            problem: R`Find and classify the stationary points of $y = x^3 - 3x^2 + 4$.`,
            steps: [
              '$\\frac{dy}{dx} = 3x^2 - 6x = 3x(x - 2)$. Setting this to zero gives $x = 0$ or $x = 2$.',
              'When $x = 0$, $y = 4$; when $x = 2$, $y = 8 - 12 + 4 = 0$. The stationary points are $(0, 4)$ and $(2, 0)$.',
              'Second derivative: $\\frac{d^2y}{dx^2} = 6x - 6$.',
              'At $x = 0$, $\\frac{d^2y}{dx^2} = -6 < 0$, so $(0, 4)$ is a maximum. At $x = 2$, $\\frac{d^2y}{dx^2} = 6 > 0$, so $(2, 0)$ is a minimum.',
            ],
            answer: R`Maximum at $(0, 4)$; minimum at $(2, 0)$`,
          },
        ],
        commonMistakes: [
          'Forgetting to rewrite terms such as $\\frac{3}{x^2}$ as $3x^{-2}$ before differentiating.',
          'Using the tangent gradient as the normal gradient instead of the negative reciprocal.',
          'Finding stationary points but not checking which is a maximum and which is a minimum.',
        ],
        examTips: [
          'For optimisation problems, define the quantity to be optimised, write it as a function of one variable, then differentiate and set to zero.',
          'Always check the second derivative or the sign of the gradient either side if the question asks you to justify the nature of a stationary point.',
        ],
      },
      questions: [
        mcq('easy', R`Differentiate $y = 4x^3 - 2x + 7$ with respect to $x$.`, [R`$12x^2 - 2$`, R`$12x^2 - 2x$`, R`$4x^2 - 2$`, R`$12x^3 - 2$`], 0, R`Using the power rule: $\frac{d}{dx}(4x^3) = 12x^2$, $\frac{d}{dx}(-2x) = -2$, and the constant 7 differentiates to 0.`),
        short('medium', R`Find the coordinates of the stationary point of $y = x^2 - 6x + 11$ and determine its nature.`, R`$\frac{dy}{dx} = 2x - 6 = 0$ gives $x = 3$. Then $y = 9 - 18 + 11 = 2$, so the stationary point is $(3, 2)$. Since $\frac{d^2y}{dx^2} = 2 > 0$, it is a minimum point.`, [
          ['Differentiates and sets gradient to zero', ['2x - 6', '2x-6', 'x = 3', 'x=3']],
          ['Finds y-coordinate 2', ['y = 2', 'y=2', '(3, 2)', '(3,2)']],
          ['Classifies as minimum using second derivative', ['minimum', '2 > 0', 'positive']],
        ]),
        structured('hard', R`A closed cylindrical can has radius $r$ cm and height $h$ cm. Its total surface area is $150\pi\text{ cm}^2$. (a) Show that $h = \frac{75}{r} - r$. (b) Find the value of $r$ that maximises the volume, and the maximum volume.`, R`(a) Surface area $= 2\pi r^2 + 2\pi rh = 150\pi$. Dividing by $2\pi r$: $r + h = \frac{75}{r}$, so $h = \frac{75}{r} - r$. (b) Volume $V = \pi r^2h = \pi r^2\left(\frac{75}{r} - r\right) = \pi(75r - r^3)$. Then $\frac{dV}{dr} = \pi(75 - 3r^2) = 0$, so $r^2 = 25$ and $r = 5$ (since $r > 0$). $\frac{d^2V}{dr^2} = -6\pi r < 0$, so this is a maximum. $V = \pi(75(5) - 125) = 250\pi \approx 785\text{ cm}^3$.`, [
          ['Uses surface area formula and divides by 2πr', ['2πr^2 + 2πrh', '2πr² + 2πrh', '150π']],
          ['Forms volume expression in terms of r', ['75r - r^3', '75r - r³', 'π(75r']],
          ['Differentiates and solves r = 5', ['75 - 3r^2', 'r = 5', 'r=5', 'r^2 = 25']],
          ['Justifies maximum with second derivative', ['-6πr', '-6π', 'maximum', 'negative']],
          ['Calculates maximum volume 250π', ['250π', '250π cm', '785']],
        ]),
      ],
    }),
  ],
};
