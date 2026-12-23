import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'computer-science',
  name: 'Computer Science',
  icon: 'Code2',
  color: '#3D5A80',
  tagline: 'Systems, algorithms and computation',
  description:
    'Learn how computers represent, process and communicate information, and develop the algorithmic thinking examiners look for.',
  topics: [
    topic({
      slug: 'computer-systems-and-architecture',
      title: 'Computer Systems & Architecture',
      summary: 'Explain the fetch–decode–execute cycle, CPU components, memory types and the stored-program concept.',
      estMinutes: 40,
      diagram: 'circuit',
      content: {
        overview: [
          'A computer system consists of hardware and software working together. The central processing unit (CPU) fetches instructions from memory, decodes them and executes them, repeating this cycle continuously.',
          'The Von Neumann architecture stores both data and instructions in the same memory. The arithmetic logic unit (ALU) performs calculations, the control unit coordinates operations and registers provide fast temporary storage.',
        ],
        keyPoints: [
          'The program counter (PC) holds the address of the next instruction; the memory address register (MAR) holds the address being accessed.',
          'The memory data register (MDR) holds the data or instruction being transferred; the accumulator (ACC) stores intermediate results.',
          'Clock speed, number of cores and cache size affect CPU performance.',
          'RAM is volatile and stores currently running programs and data; ROM is non-volatile and stores the bootstrap loader.',
        ],
        definitions: [
          { term: 'Fetch–decode–execute cycle', meaning: 'The repeated process by which the CPU retrieves an instruction from memory, interprets it and carries it out.' },
          { term: 'Von Neumann architecture', meaning: 'A computer design in which instructions and data are stored in the same memory and share the same buses.' },
          { term: 'Cache', meaning: 'Small, very fast memory close to the CPU that stores frequently used instructions and data.' },
        ],
        formulas: [
          { name: 'Clock cycle time', latex: 'T = \\frac{1}{f}', note: 'A 3.2 GHz clock has a cycle time of about 0.3125 ns.' },
          { name: 'Addressable memory', latex: '\\text{locations} = 2^{n}', note: 'An $n$-bit address bus can address $2^n$ memory locations.' },
        ],
        workedExamples: [
          {
            title: 'Describing the fetch stage',
            problem: 'Describe what happens during the fetch stage of the fetch–decode–execute cycle.',
            steps: [
              'The address in the program counter (PC) is copied to the memory address register (MAR).',
              'The control unit sends a read signal along the control bus.',
              'The instruction at that address is transferred from RAM to the memory data register (MDR) via the data bus.',
              'The instruction is copied to the current instruction register (CIR), and the PC is incremented to point to the next instruction.',
            ],
            answer: 'PC → MAR, read signal sent, instruction → MDR → CIR, and PC incremented.',
          },
        ],
        commonMistakes: [
          'Confusing the MAR (holds an address) with the MDR (holds data or an instruction).',
          'Saying ROM is volatile or can be easily overwritten; ROM retains its contents when power is off.',
          'Thinking more cores always make every program faster; programs must be written to use multiple cores.',
        ],
        examTips: [
          'Learn the role of each register and practise describing the cycle in order using the register names.',
          'For performance questions, explain how each factor increases the number of instructions completed per second.',
        ],
      },
      questions: [
        mcq('easy', 'Which register holds the address of the next instruction to be fetched?', ['Memory Data Register (MDR)', 'Program Counter (PC)', 'Accumulator (ACC)', 'Current Instruction Register (CIR)'], 1, 'The program counter holds the memory address of the next instruction to be fetched.'),
        short('medium', 'Explain how increasing the clock speed of a CPU can improve its performance.', 'A higher clock speed means more fetch–decode–execute cycles can be completed each second, so more instructions are processed per unit time and programs run faster, provided other components such as memory do not become a bottleneck.', [
          ['More cycles per second', ['more cycles', 'cycles per second', 'instructions per second', 'faster']],
          ['More instructions processed or programs run faster', ['instructions', 'faster', 'processed']],
        ]),
      ],
    }),
    topic({
      slug: 'data-representation',
      title: 'Data Representation',
      summary: 'Convert between binary, denary and hexadecimal, perform binary arithmetic and explain how text, images and sound are represented.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Computers store all data as binary because electronic circuits have two stable states. Understanding binary, hexadecimal and data representation allows you to explain how numbers, text, images and sound are encoded.',
          'Text is stored using character sets such as ASCII and Unicode. Images are stored as a grid of pixels, each with a binary colour value. Sound is sampled at regular intervals, with sample rate and bit depth affecting quality and file size.',
        ],
        keyPoints: [
          'Binary place values are powers of 2; hexadecimal uses base 16 with digits 0–9 and A–F.',
          'One hexadecimal digit represents exactly four binary bits (a nibble).',
          'A bitmap image’s file size depends on width × height × colour depth.',
          'Sampling rate is the number of samples per second; bit depth is the number of bits per sample.',
        ],
        definitions: [
          { term: 'Bit', meaning: 'A binary digit, either 0 or 1; the smallest unit of data.' },
          { term: 'Colour depth', meaning: 'The number of bits used to represent the colour of each pixel in an image.' },
          { term: 'Sampling resolution', meaning: 'The number of samples taken per second when converting analogue sound to digital data.' },
        ],
        formulas: [
          { name: 'Image file size', latex: '\\text{Size} = \\text{width} \\times \\text{height} \\times \\text{colour depth}', note: 'Result is in bits; divide by 8 for bytes.' },
          { name: 'Sound file size', latex: '\\text{Size} = \\text{sample rate} \\times \\text{bit depth} \\times \\text{duration} \\times \\text{channels}', note: 'Divide by 8 to convert bits to bytes.' },
          { name: 'Number of colours', latex: '\\text{colours} = 2^{\\text{colour depth}}', note: 'A colour depth of 8 bits gives 256 colours.' },
        ],
        workedExamples: [
          {
            title: 'Converting binary to denary and hexadecimal',
            problem: 'Convert the binary number 1101 0110 to denary and to hexadecimal.',
            steps: [
              'Denary: $128 + 64 + 16 + 4 + 2 = 214$.',
              'Split into nibbles: 1101 and 0110.',
              '$1101_2 = 13_{10} = D_{16}$ and $0110_2 = 6_{16}$.',
              'So $1101\\,0110_2 = D6_{16}$.',
            ],
            answer: 'Denary 214; hexadecimal D6.',
          },
        ],
        commonMistakes: [
          'Mixing up bit depth and sample rate in sound calculations.',
          'Forgetting to convert bits to bytes or kilobytes when asked for file size in KB.',
          'Reading binary place values from left to right instead of right to left (1, 2, 4, 8, …).',
        ],
        examTips: [
          'Show binary place values above the digits to avoid place-value errors.',
          'When comparing image quality, link higher resolution and colour depth to more detail and more accurate colours, and note the larger file size.',
        ],
      },
      questions: [
        mcq('easy', 'How many bits are required to represent 16 different colours?', ['2 bits', '4 bits', '8 bits', '16 bits'], 1, 'With $n$ bits you can represent $2^n$ values. $2^4 = 16$, so 4 bits are needed.'),
        structured('medium', 'An image is 800 pixels wide, 600 pixels high and uses a colour depth of 24 bits. Calculate its uncompressed file size in megabytes. (1 MB = 1 000 000 bytes)', 'File size in bits = 800 × 600 × 24 = 11 520 000 bits. In bytes = 11 520 000 ÷ 8 = 1 440 000 bytes. In MB = 1 440 000 ÷ 1 000 000 = 1.44 MB.', [
          ['Multiplies width × height × colour depth', ['800 × 600', '800 x 600', '11 520 000', '11520000']],
          ['Divides by 8 to convert to bytes', ['1 440 000', '1440000', '1.44']],
          ['Converts to MB correctly', ['1.44', '1.44 mb']],
        ]),
      ],
    }),
    topic({
      slug: 'programming-fundamentals',
      title: 'Programming Fundamentals',
      summary: 'Use variables, data types, selection, iteration and subprograms to design clear, testable programs.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Programs are sequences of instructions that manipulate data. You need to choose appropriate data types, use meaningful identifiers and control the flow of execution with selection and iteration.',
          'Subprograms (procedures and functions) break problems into manageable parts, reduce repetition and make programs easier to test and maintain. Functions return a value; procedures do not.',
        ],
        keyPoints: [
          'Common data types: integer, real, Boolean, character and string.',
          'Sequence, selection (IF/CASE) and iteration (FOR/WHILE) are the three basic control structures.',
          'A function returns a single value; a procedure performs an action without returning a value.',
          'Local variables exist only inside a subprogram; global variables can be accessed throughout the program, which increases the risk of unintended changes.',
        ],
        definitions: [
          { term: 'Variable', meaning: 'A named storage location in memory whose value can change while the program runs.' },
          { term: 'Iteration', meaning: 'The repetition of a block of code, either a fixed number of times (count-controlled) or until a condition changes (condition-controlled).' },
          { term: 'Parameter', meaning: 'A value passed into a subprogram so that it can work with different data each time it is called.' },
        ],
        formulas: [
          { name: 'Count-controlled loop', latex: '\\text{FOR } i \\leftarrow 1 \\text{ TO } n \\text{ DO } \\ldots \\text{ ENDFOR}', note: 'Use when the number of repetitions is known.' },
          { name: 'Condition-controlled loop', latex: '\\text{WHILE } \\text{condition} \\text{ DO } \\ldots \\text{ ENDWHILE}', note: 'Use when repetition depends on a changing condition.' },
        ],
        workedExamples: [
          {
            title: 'Writing a validation loop',
            problem: 'Write pseudocode that repeatedly asks the user for an exam mark until a value between 0 and 100 inclusive is entered.',
            steps: [
              'Use a condition-controlled loop because the number of attempts is unknown.',
              'Read the input inside the loop, then test the condition.',
              'Repeat while the mark is outside the valid range.',
            ],
            answer: 'REPEAT INPUT mark UNTIL mark >= 0 AND mark <= 100',
          },
        ],
        commonMistakes: [
          'Using a WHILE loop when the condition is checked after the input, so an invalid first value is never validated.',
          'Confusing = (assignment) with == (comparison) in languages that use both.',
          'Forgetting to update the loop counter inside a WHILE loop, causing an infinite loop.',
        ],
        examTips: [
          'Use meaningful variable names and declare data types where the question asks for pseudocode.',
          'When asked to test a program, choose normal, boundary and erroneous test data and state the expected result.',
        ],
      },
      questions: [
        mcq('easy', 'Which data type is most suitable for storing whether a student has paid their fees?', ['Integer', 'String', 'Boolean', 'Real'], 2, 'A Boolean stores one of two values, True or False, which suits a yes/no condition such as whether fees have been paid.'),
        short('medium', 'Explain one advantage of using a function in a program.', 'A function breaks a problem into a smaller, reusable block of code, so it can be called multiple times without repeating code. This makes the program easier to test, debug and maintain.', [
          ['Reusable or avoids repetition', ['reuse', 'reusable', 'repeat', 'called multiple', 'once']],
          ['Easier to test, debug or maintain', ['test', 'debug', 'maintain', 'readab', 'modular']],
        ]),
      ],
    }),
    topic({
      slug: 'algorithms-and-logic',
      title: 'Algorithms & Logic',
      summary: 'Design and trace algorithms using flowcharts, pseudocode and logic gates, and compare searching and sorting methods.',
      estMinutes: 40,
      diagram: 'logicGate',
      content: {
        overview: [
          'An algorithm is a precise sequence of steps for solving a problem. You need to design algorithms, trace them with test data, and represent them using pseudocode or flowcharts.',
          'Logic gates process binary inputs. AND, OR and NOT are the basic gates; combinations such as NAND and XOR can be built from them. Truth tables show the output for every possible combination of inputs.',
        ],
        keyPoints: [
          'A linear search checks each item in turn; it works on unsorted data but is inefficient for large lists.',
          'A binary search repeatedly halves a sorted list and is much faster for large datasets, but the data must be sorted.',
          'Bubble sort compares and swaps adjacent items repeatedly; merge sort divides the list and merges sorted sublists, which is more efficient for large lists.',
          'NOT inverts the input; AND outputs 1 only when both inputs are 1; OR outputs 1 when at least one input is 1.',
        ],
        definitions: [
          { term: 'Algorithm', meaning: 'A finite sequence of unambiguous steps that solves a problem.' },
          { term: 'Truth table', meaning: 'A table showing the output of a logic circuit for every possible combination of inputs.' },
          { term: 'Dry run', meaning: 'Tracing an algorithm by hand with sample data to check its logic and find errors.' },
        ],
        formulas: [
          { name: 'Binary search comparisons', latex: '\\text{max comparisons} \\approx \\log_2 n', note: 'For 1 000 items, about 10 comparisons are needed.' },
          { name: 'Logic expressions', latex: 'Q = A \\cdot B \\;(\\text{AND}), \\quad Q = A + B \\;(\\text{OR}), \\quad Q = \\overline{A} \\;(\\text{NOT})', note: 'Use a bar or prime for NOT.' },
        ],
        workedExamples: [
          {
            title: 'Tracing a binary search',
            problem: 'A sorted list is [3, 7, 9, 12, 15, 18, 21, 24, 27, 30]. How many comparisons does a binary search take to find 21?',
            steps: [
              'Middle item is 15 (index 5); 21 > 15, so discard the left half including 15.',
              'Remaining: [18, 21, 24, 27, 30]; middle is 24; 21 < 24, so discard 24 and above.',
              'Remaining: [18, 21]; middle (lower) is 18; 21 > 18, discard 18.',
              'Remaining: [21]; found 21. The search took 4 comparisons.',
            ],
            answer: '4 comparisons.',
          },
        ],
        commonMistakes: [
          'Using a binary search on unsorted data.',
          'Writing truth-table rows in the wrong order or missing one of the $2^n$ combinations.',
          'Using “=” instead of “←” for assignment in pseudocode.',
        ],
        examTips: [
          'When tracing an algorithm, draw a table with a column for each variable and update it line by line.',
          'For logic-circuit questions, label intermediate outputs before combining them.',
        ],
      },
      questions: [
        mcq('easy', 'Which logic gate outputs 1 only when both inputs are 1?', ['OR', 'NOT', 'AND', 'XOR'], 2, 'An AND gate outputs 1 only when both inputs are 1.'),
        short('medium', 'Explain one advantage of a binary search over a linear search.', 'A binary search halves the search space with each comparison, so it finds an item in far fewer comparisons for large datasets. However, the list must be sorted first.', [
          ['Halves search space or fewer comparisons', ['half', 'fewer comparisons', 'faster', 'log', 'efficient']],
          ['Requires sorted data', ['sorted', 'ordered']],
        ]),
      ],
    }),
    topic({
      slug: 'networks-and-the-internet',
      title: 'Networks & the Internet',
      summary: 'Compare network types, explain protocols, IP addressing and the layered nature of internet communication.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'A network connects devices so that they can share data and resources. Networks may be local (LAN) or wide (WAN), wired or wireless, and are organised using different topologies.',
          'The internet is a global network of networks that uses TCP/IP. Data is broken into packets, routed independently and reassembled at the destination. Protocols provide the rules that make communication reliable and secure.',
        ],
        keyPoints: [
          'A LAN covers a small geographical area and is usually owned by one organisation; a WAN covers a large area and often uses infrastructure owned by third parties.',
          'TCP ensures reliable, ordered delivery and retransmits lost packets; IP handles addressing and routing.',
          'HTTP/HTTPS transfers web pages; HTTPS encrypts traffic using TLS. SMTP sends email; IMAP and POP retrieve it; FTP transfers files.',
          'A MAC address is a unique hardware identifier; an IP address identifies a device’s location on a network.',
        ],
        definitions: [
          { term: 'Protocol', meaning: 'A set of rules that governs how devices communicate over a network.' },
          { term: 'Packet', meaning: 'A small unit of data transmitted over a network, containing header information and a payload.' },
          { term: 'Bandwidth', meaning: 'The amount of data that can be transmitted over a connection in a given time.' },
        ],
        formulas: [
          { name: 'IPv4 address space', latex: '2^{32} \\approx 4.3 \\times 10^9', note: 'IPv6 uses 128-bit addresses: $2^{128}$.' },
          { name: 'Data transfer time', latex: 't = \\frac{\\text{file size}}{\\text{transfer rate}}', note: 'Keep units consistent (bits vs bytes).' },
        ],
        workedExamples: [
          {
            title: 'Calculating transfer time',
            problem: 'A 24 MB file is downloaded over a 20 Mbps connection. Calculate the minimum download time in seconds.',
            steps: [
              'Convert MB to bits: $24 \\times 8 = 192$ megabits.',
              'Time $= \\frac{192\\text{ Mb}}{20\\text{ Mbps}} = 9.6$ seconds.',
            ],
            answer: '9.6 seconds (ignoring overheads).',
          },
        ],
        commonMistakes: [
          'Confusing bits and bytes when calculating transfer times (1 byte = 8 bits).',
          'Saying HTTPS makes a website “safe” in every sense; it encrypts traffic but does not guarantee the site is trustworthy.',
          'Confusing IP addresses (logical, can change) with MAC addresses (physical, fixed to hardware).',
        ],
        examTips: [
          'For “describe how data travels” questions, mention packetisation, headers, routing and reassembly.',
          'Evaluate network security by discussing encryption, firewalls, access levels and physical security.',
        ],
      },
      questions: [
        mcq('easy', 'Which protocol is used to send email from a client to a mail server?', ['HTTP', 'SMTP', 'FTP', 'IMAP'], 1, 'SMTP (Simple Mail Transfer Protocol) is used for sending email; IMAP and POP are used for retrieving it.'),
        short('medium', 'Explain why data is broken into packets before being sent across the internet.', 'Small packets can be routed independently along the most efficient available paths, so a failure on one route only affects a few packets, which can be resent. This makes transmission more efficient and resilient, and allows different packets to be interleaved on shared links.', [
          ['Packets can be routed independently or take different routes', ['route', 'different path', 'independent']],
          ['Retransmission or resilience to failure', ['resend', 'retransmit', 'resilien', 'failure', 'lost']],
          ['Efficient use of shared links', ['efficient', 'shared', 'bandwidth', 'interleav']],
        ]),
      ],
    }),
    topic({
      slug: 'databases-and-sql',
      title: 'Databases & SQL',
      summary: 'Design relational databases, identify primary and foreign keys, and write SQL queries to retrieve and modify data.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'A relational database stores data in tables linked by keys. This reduces duplication (data redundancy) and helps maintain data integrity.',
          'SQL (Structured Query Language) is used to create, query, update and delete data. You need to be able to write and interpret SELECT queries with WHERE, ORDER BY and aggregate functions, as well as INSERT, UPDATE and DELETE statements.',
        ],
        keyPoints: [
          'A primary key uniquely identifies each record in a table; a foreign key is a primary key from another table used to create a relationship.',
          'Normalisation organises data into related tables to reduce redundancy and avoid anomalies.',
          'SELECT retrieves data; WHERE filters rows; ORDER BY sorts results; GROUP BY groups rows for aggregate functions.',
          'SQL aggregate functions include COUNT, SUM, AVG, MIN and MAX.',
        ],
        definitions: [
          { term: 'Primary key', meaning: 'A field that uniquely identifies each record in a table.' },
          { term: 'Foreign key', meaning: 'A field in one table that refers to the primary key of another table, creating a link between them.' },
          { term: 'Data redundancy', meaning: 'Unnecessary duplication of data, which wastes storage and can lead to inconsistencies.' },
        ],
        formulas: [
          { name: 'Basic SELECT query', latex: '\\text{SELECT fields FROM table WHERE condition ORDER BY field;}', note: 'Use * to select all fields.' },
          { name: 'Aggregate query', latex: '\\text{SELECT COUNT(*) FROM table WHERE condition;}', note: 'Use GROUP BY to aggregate within groups.' },
        ],
        workedExamples: [
          {
            title: 'Writing a SQL query',
            problem: 'A table Students has fields StudentID, FullName, YearGroup and AverageMark. Write an SQL query to list the FullName of students in YearGroup 11 with an AverageMark of at least 70, sorted by FullName.',
            steps: [
              'Choose the field to display: FullName.',
              'Specify the table: Students.',
              'Add conditions: YearGroup = 11 AND AverageMark >= 70.',
              'Sort the results: ORDER BY FullName ASC.',
            ],
            answer: "SELECT FullName FROM Students WHERE YearGroup = 11 AND AverageMark >= 70 ORDER BY FullName ASC;",
          },
        ],
        commonMistakes: [
          'Using = instead of >= for “at least”.',
          'Forgetting the semicolon or misspelling SELECT / WHERE.',
          'Storing a foreign key with the wrong data type so it cannot match the primary key.',
        ],
        examTips: [
          'Write SQL keywords in capitals and put each clause on a new line to make queries easier to read and debug.',
          'When designing tables, underline the primary key and mark foreign keys clearly.',
        ],
      },
      questions: [
        mcq('easy', 'Which SQL clause is used to filter rows in a SELECT query?', ['ORDER BY', 'WHERE', 'GROUP BY', 'FROM'], 1, 'The WHERE clause specifies a condition that rows must satisfy to be included in the results.'),
        short('medium', 'Explain why a foreign key is used in a relational database.', 'A foreign key links a record in one table to the primary key of another table, creating a relationship between the tables. This allows related data to be stored once and referenced, reducing redundancy and maintaining referential integrity.', [
          ['Links tables or references primary key', ['link', 'relationship', 'references', 'primary key']],
          ['Reduces redundancy or maintains integrity', ['redundan', 'duplication', 'integrity', 'consisten']],
        ]),
      ],
    }),
    topic({
      slug: 'cyber-security-and-ethics',
      title: 'Cyber Security & Ethics',
      summary: 'Identify common cyber threats and protection methods, and evaluate the ethical, legal and environmental impacts of technology.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'As more of life moves online, protecting systems and data becomes essential. Common threats include malware, phishing, social engineering, brute-force attacks and denial-of-service attacks.',
          'Organisations use a range of defences: strong authentication, access levels, firewalls, encryption, anti-malware software and regular backups. Technology also raises ethical and legal questions about privacy, intellectual property and the digital divide.',
        ],
        keyPoints: [
          'Phishing tricks users into revealing credentials through fake messages; it targets the human rather than the system.',
          'Encryption converts plaintext into ciphertext so intercepted data cannot be read without the key.',
          'A firewall monitors and filters incoming and outgoing network traffic.',
          'Penetration testing identifies vulnerabilities before malicious attackers exploit them.',
        ],
        definitions: [
          { term: 'Malware', meaning: 'Malicious software designed to damage, disrupt or gain unauthorised access to a system.' },
          { term: 'Social engineering', meaning: 'Manipulating people into revealing confidential information or performing actions that compromise security.' },
          { term: 'Encryption', meaning: 'The process of encoding data so that it can only be read by someone possessing the correct key.' },
        ],
        formulas: [
          { name: 'Caesar cipher encryption', latex: 'C = (P + k) \\bmod 26', note: 'Decryption uses $P = (C - k) \\bmod 26$.' },
          { name: 'Password strength', latex: '\\text{combinations} = c^{L}', note: '$c$ character choices, $L$ password length.' },
        ],
        workedExamples: [
          {
            title: 'Identifying a phishing attack',
            problem: 'A student receives an email claiming to be from the school IT department asking them to click a link and confirm their password within 24 hours or lose access. Explain why this is likely a phishing attack and what the student should do.',
            steps: [
              'The message creates urgency and asks for credentials, which legitimate IT departments rarely do by email.',
              'The link may lead to a fake login page designed to steal the password.',
              'The student should not click the link or reply; they should report it to the IT department and verify through an official channel.',
            ],
            answer: 'It uses urgency and a credential request to trick the user; the student should report it without clicking the link.',
          },
        ],
        commonMistakes: [
          'Saying antivirus software alone guarantees security; it must be kept updated and combined with other measures.',
          'Confusing a firewall (filters network traffic) with encryption (scrambles data).',
          'Ignoring the human factor: many breaches begin with a successful phishing or social-engineering attack.',
        ],
        examTips: [
          'For each threat, name a specific defence and explain how it reduces the risk.',
          'In ethics questions, present both benefits and drawbacks and reach a reasoned judgement.',
        ],
      },
      questions: [
        mcq('easy', 'What is the main purpose of encryption?', ['To speed up data transmission', 'To prevent unauthorised users from reading data', 'To back up data automatically', 'To filter malicious network traffic'], 1, 'Encryption scrambles data so that only someone with the correct key can read it.'),
        short('medium', 'Explain two ways a school can protect its network from unauthorised access.', 'The school can use strong passwords with multi-factor authentication so that stolen credentials alone are not enough to log in. It can also set access levels so students and staff only see the files they need, and install a firewall to filter malicious traffic.', [
          ['Strong passwords or multi-factor authentication', ['password', 'multi-factor', 'two-factor', 'authentication']],
          ['Access levels or user permissions', ['access level', 'permission', 'user level', 'restrict']],
          ['Firewall filtering traffic', ['firewall']],
        ]),
      ],
    }),
  ],
};
