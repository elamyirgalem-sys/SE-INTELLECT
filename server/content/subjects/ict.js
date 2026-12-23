import { mcq, short, structured, topic } from '../helpers.js';

const R = String.raw;

export default {
  slug: 'ict',
  name: 'ICT',
  icon: 'MonitorSmartphone',
  color: '#4C6B8A',
  tagline: 'Digital tools for real-world problems',
  description:
    'Develop practical confidence with digital devices, data, spreadsheets, databases and web design, and use technology responsibly.',
  topics: [
    topic({
      slug: 'digital-devices-and-operating-systems',
      title: 'Digital Devices & Operating Systems',
      summary: 'Compare input, output, storage and processing devices, and explain the functions of an operating system.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Digital devices collect, process, store and output data. Choosing the right device depends on the task, the environment and the user’s needs — for example, a graphic designer needs a high-resolution display and a pressure-sensitive tablet.',
          'An operating system manages hardware and software resources. It provides a user interface, manages memory and files, schedules tasks and handles security and device drivers.',
        ],
        keyPoints: [
          'Input devices convert real-world data into digital form; output devices present processed data to the user.',
          'Primary storage (RAM) is fast and volatile; secondary storage (SSD, HDD, flash) is non-volatile and holds files long term.',
          'An operating system manages memory, peripherals, users, files and running programs.',
          'Accessibility features such as screen readers, text-to-speech and adjustable contrast make technology usable for more people.',
        ],
        definitions: [
          { term: 'Operating system', meaning: 'System software that manages computer hardware and provides services for application software.' },
          { term: 'Peripheral', meaning: 'Any device connected to a computer to provide input, output or additional storage.' },
          { term: 'Volatile memory', meaning: 'Memory that loses its contents when power is removed, such as RAM.' },
        ],
        formulas: [
          { name: 'Storage capacity', latex: '1\\text{ KB} = 1000\\text{ bytes}, \\quad 1\\text{ MB} = 1000\\text{ KB}, \\quad 1\\text{ GB} = 1000\\text{ MB}', note: 'Some systems use powers of 1024; check the units given in a question.' },
          { name: 'File transfer time', latex: 't = \\frac{\\text{file size}}{\\text{transfer rate}}', note: 'Convert bytes to bits when the rate is in bits per second.' },
        ],
        workedExamples: [
          {
            title: 'Choosing devices for a school reception',
            problem: 'A school reception needs to capture visitor details, print badges and display a signing-in screen for visitors. Recommend suitable devices and justify each choice.',
            steps: [
              'A touchscreen tablet or touchscreen monitor allows visitors to sign in directly, with an on-screen keyboard.',
              'A thermal label printer is suitable for printing visitor badges quickly and cheaply.',
              'A barcode or QR scanner could speed up checking pre-registered visitors.',
              'The devices should be durable and simple to use for visitors with different levels of digital confidence.',
            ],
            answer: 'A touchscreen sign-in terminal, thermal badge printer and optional QR scanner meet the reception’s input, output and usability needs.',
          },
        ],
        commonMistakes: [
          'Calling RAM “secondary storage”; RAM is primary, volatile memory.',
          'Confusing system software (operating system, utilities) with application software (word processor, browser).',
          'Assuming the most expensive device is always best; suitability for the task and user is more important.',
        ],
        examTips: [
          'For device-choice questions, justify each choice with a specific feature and benefit for the user.',
          'Learn the functions of an operating system as a list and be ready to explain each one with an example.',
        ],
      },
      questions: [
        mcq('easy', 'Which of the following is an example of system software?', ['Web browser', 'Word processor', 'Operating system', 'Presentation software'], 2, 'An operating system is system software that manages hardware and provides a platform for application software.'),
        short('medium', 'Explain two functions of an operating system.', 'An operating system manages memory by allocating space to running programs and freeing it when they close. It also manages files and folders, allowing users to save, organise and retrieve data, and it provides a user interface so users can interact with the computer.', [
          ['Memory management', ['memory', 'ram', 'allocat']],
          ['File management or user interface', ['file', 'folder', 'interface', 'user']],
        ]),
      ],
    }),
    topic({
      slug: 'data-networks-and-the-internet',
      title: 'Data, Networks & the Internet',
      summary: 'Explain data quality, network types, internet services and how digital communication supports collaboration.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Data becomes information when it is processed and given context. Good decisions depend on accurate, timely and relevant data, so validation and verification are essential.',
          'Networks allow devices to share resources and communicate. The internet provides services such as the web, email, cloud storage and video conferencing, each with different demands on bandwidth and security.',
        ],
        keyPoints: [
          'Validation checks whether data is reasonable or follows rules; verification checks whether data has been copied or entered correctly.',
          'Common validation checks include range, type, length, presence, format and lookup checks.',
          'Cloud computing stores data and runs services on remote servers accessed over the internet.',
          'Bandwidth, latency and reliability affect the quality of video calls and online collaboration.',
        ],
        definitions: [
          { term: 'Validation', meaning: 'An automated check that ensures input data falls within acceptable rules, such as a range check.' },
          { term: 'Verification', meaning: 'Checking that data has been entered or transferred accurately, for example by double entry or proofreading.' },
          { term: 'Cloud computing', meaning: 'The delivery of computing services such as storage and software over the internet.' },
        ],
        formulas: [
          { name: 'Data transfer rate', latex: '\\text{Rate} = \\frac{\\text{data transferred}}{\\text{time}}', note: 'Often measured in Mbps.' },
          { name: 'Range check', latex: '\\text{min} \\leq x \\leq \\text{max}', note: 'Rejects values outside acceptable limits.' },
        ],
        workedExamples: [
          {
            title: 'Choosing validation checks',
            problem: 'A school online form collects a student’s date of birth, gender and email address. Suggest a suitable validation check for each field.',
            steps: [
              'Date of birth: a range check or date-format check to ensure a plausible date and format.',
              'Gender: a lookup check with a fixed list of options (plus a preferred option where appropriate).',
              'Email address: a presence check and format check to ensure an @ symbol and a valid domain structure.',
            ],
            answer: 'Date: range/format; gender: lookup; email: presence and format checks.',
          },
        ],
        commonMistakes: [
          'Saying validation guarantees data is correct; it only checks that data is reasonable, so verification is still needed.',
          'Confusing the internet (global network infrastructure) with the World Wide Web (a service that runs on it).',
          'Ignoring bandwidth limitations when recommending cloud-based video for a school with a slow connection.',
        ],
        examTips: [
          'Name the validation check and explain exactly what it checks in the context of the field.',
          'When evaluating cloud computing, consider cost, access, scalability, dependence on connectivity and data security.',
        ],
      },
      questions: [
        mcq('easy', 'Which validation check ensures that a value is entered into a field?', ['Range check', 'Presence check', 'Format check', 'Lookup check'], 1, 'A presence check ensures that the field is not left blank.'),
        short('medium', 'Explain one advantage and one disadvantage of storing school files in the cloud.', 'Advantage: staff and students can access files from any device with an internet connection, and files are automatically backed up. Disadvantage: if the internet connection fails, files cannot be accessed, and sensitive data depends on the provider’s security.', [
          ['Advantage: access anywhere or automatic backup', ['anywhere', 'any device', 'remote', 'backup', 'collaborat']],
          ['Disadvantage: needs internet or security concerns', ['internet', 'connectivity', 'offline', 'security', 'privacy']],
        ]),
      ],
    }),
    topic({
      slug: 'online-safety-and-security',
      title: 'Online Safety & Security',
      summary: 'Recognise online risks, apply safe practices and evaluate security measures for individuals and organisations.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Online safety involves protecting people as well as systems. Risks include phishing, malware, identity theft, cyberbullying, sextortion, grooming and the spread of misinformation.',
          'Technical measures such as strong authentication, encryption, firewalls and updates work alongside behavioural measures: thinking before clicking, checking privacy settings and reporting suspicious activity.',
        ],
        keyPoints: [
          'Use strong, unique passwords and multi-factor authentication for important accounts.',
          'Never share personal details or verification codes with anyone online, even someone claiming to be an official.',
          'Check the sender, URL and tone of messages before clicking links or downloading attachments.',
          'Report cyberbullying and suspicious contact to a trusted adult or platform, and preserve evidence with screenshots.',
        ],
        definitions: [
          { term: 'Phishing', meaning: 'A fraudulent attempt to obtain sensitive information by disguising as a trustworthy entity in electronic communication.' },
          { term: 'Digital footprint', meaning: 'The trail of data a person leaves behind through their online activity.' },
          { term: 'Two-factor authentication', meaning: 'A security process requiring two different forms of identification before access is granted.' },
        ],
        formulas: [
          { name: 'Risk assessment', latex: '\\text{Risk} = \\text{likelihood} \\times \\text{impact}', note: 'Use to prioritise which threats to address first.' },
          { name: 'Password combinations', latex: 'c^L', note: 'Longer passwords with more character types are exponentially harder to guess.' },
        ],
        workedExamples: [
          {
            title: 'Responding to an online scam',
            problem: 'A student receives a message on social media offering a free phone if they send a small delivery fee and verify their identity by sending a photo of their ID. Explain the risks and the correct response.',
            steps: [
              'The offer is too good to be true and creates a sense of urgency — common signs of a scam.',
              'Sending money and ID could lead to financial loss and identity theft.',
              'The student should not reply, send money or share documents; they should block and report the account and tell a trusted adult.',
            ],
            answer: 'Do not pay or send ID; block and report the account, and tell a trusted adult.',
          },
        ],
        commonMistakes: [
          'Assuming a message is safe because it comes from a friend; accounts can be hacked.',
          'Sharing passwords with friends, even those considered trustworthy.',
          'Treating online safety as only a technical issue and ignoring behaviour and reporting.',
        ],
        examTips: [
          'For scenario questions, identify the specific risk, the consequence and a practical action the person should take.',
          'Mention both technical and behavioural measures when asked how to improve security.',
        ],
      },
      questions: [
        mcq('easy', 'What should you do first if you receive a suspicious email asking you to confirm your bank details?', ['Click the link to check if it is real', 'Reply asking for more information', 'Do not click or reply, and report it', 'Forward it to all your contacts as a warning'], 2, 'You should not interact with suspicious messages. Report them through the official channel and delete them.'),
        short('medium', 'Explain two ways a student can protect their online accounts.', 'They can use strong, unique passwords for each account and enable two-factor authentication, so that a stolen password alone is not enough to gain access. They should also avoid clicking suspicious links and keep their devices updated.', [
          ['Strong unique passwords', ['password', 'passphrase']],
          ['Two-factor authentication', ['two-factor', '2fa', 'multi-factor', 'authentication']],
          ['Avoid suspicious links or update devices', ['suspicious', 'phishing', 'update', 'link']],
        ]),
      ],
    }),
    topic({
      slug: 'documents-and-spreadsheets',
      title: 'Documents & Spreadsheets',
      summary: 'Create professional documents and use spreadsheet formulas, functions, charts and modelling techniques to solve problems.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Word processing and presentation software are used to create, format and share professional documents. Good design improves readability: consistent styles, clear headings, appropriate white space and accessible colour contrast.',
          'Spreadsheets are powerful modelling tools. Formulas recalculate automatically when inputs change, and functions such as SUM, AVERAGE, IF and COUNTIF allow complex decisions to be automated.',
        ],
        keyPoints: [
          'Use relative references (A1) when a formula should adjust when copied; use absolute references ($A$1) when it should stay fixed.',
          'A spreadsheet model uses inputs, formulas and outputs so that “what-if” questions can be answered quickly.',
          'Charts should be chosen to suit the data: bar charts for comparisons, line graphs for trends over time, pie charts for proportions.',
          'Mail merge combines a document template with a data source to produce personalised letters or labels.',
        ],
        definitions: [
          { term: 'Absolute cell reference', meaning: 'A reference such as $B$2 that does not change when a formula is copied to another cell.' },
          { term: 'Spreadsheet model', meaning: 'A set of formulas and inputs that represents a real situation and can be changed to test different scenarios.' },
          { term: 'Mail merge', meaning: 'A feature that combines a template document with a data source to create personalised copies.' },
        ],
        formulas: [
          { name: 'Common spreadsheet functions', latex: '=SUM(B2:B10), \\quad =AVERAGE(B2:B10), \\quad =IF(B2>=50, "Pass", "Fail")', note: 'Arguments are separated by commas in most locales.' },
          { name: 'Percentage change', latex: '=\\frac{\\text{new} - \\text{old}}{\\text{old}}', note: 'Format the cell as a percentage.' },
        ],
        workedExamples: [
          {
            title: 'Writing an IF formula',
            problem: 'A spreadsheet stores a student’s mark in cell C2. Write a formula that displays “Distinction” for marks of 75 or above, “Pass” for marks from 50 to 74, and “Retry” otherwise.',
            steps: [
              'Use nested IF functions, testing the highest band first.',
              'First test: C2 >= 75 returns “Distinction”.',
              'Otherwise test C2 >= 50: if true return “Pass”, else “Retry”.',
              'Formula: =IF(C2>=75,"Distinction",IF(C2>=50,"Pass","Retry")).',
            ],
            answer: '=IF(C2>=75,"Distinction",IF(C2>=50,"Pass","Retry"))',
          },
        ],
        commonMistakes: [
          'Forgetting the $ signs on absolute references, so copied formulas refer to the wrong cells.',
          'Using a pie chart for data that changes over time; a line graph is usually better.',
          'Typing numbers directly into formulas instead of referencing cells, which breaks the model when inputs change.',
        ],
        examTips: [
          'When asked to improve a spreadsheet model, suggest named ranges, data validation, protection and clear input/output formatting.',
          'For document design questions, refer to house style, consistent headings, readable fonts and accessibility.',
        ],
      },
      questions: [
        mcq('easy', 'Which spreadsheet formula calculates the average of cells B2 to B20?', ['=SUM(B2:B20)', '=AVERAGE(B2:B20)', '=COUNT(B2:B20)', '=MAX(B2:B20)'], 1, '=AVERAGE(B2:B20) returns the arithmetic mean of the values in that range.'),
        short('medium', 'Explain why an absolute cell reference is used in a spreadsheet formula.', 'An absolute reference such as $B$2 stays fixed when the formula is copied to other cells, which is useful when every calculation refers to the same constant or tax rate. A relative reference would shift and point to the wrong cell.', [
          ['Stays fixed when copied', ['fixed', 'does not change', 'stay', 'copied']],
          ['Used for a constant or single input cell', ['constant', 'same cell', 'tax', 'rate', 'input']],
        ]),
      ],
    }),
    topic({
      slug: 'databases-and-information-systems',
      title: 'Databases & Information Systems',
      summary: 'Design tables and queries, create user-friendly forms and reports, and explain how information systems support decisions.',
      estMinutes: 35,
      diagram: 'conceptMap',
      content: {
        overview: [
          'A database stores related data in an organised way so that it can be searched, updated and reported on efficiently. In ICT, the emphasis is on designing usable systems that meet the needs of their users.',
          'Forms make data entry easier and reduce errors; queries retrieve exactly the records needed; reports present information clearly for a particular audience and purpose.',
        ],
        keyPoints: [
          'A record is one row of a table (one person or item); a field is one column (one attribute).',
          'Data types must be appropriate for each field, such as text, number, date/time, currency, Boolean or autonumber.',
          'A one-to-many relationship links one record in a parent table to many records in a child table.',
          'Validation rules and input masks reduce data-entry errors, while forms guide users through the process.',
        ],
        definitions: [
          { term: 'Record', meaning: 'A collection of fields about one person, item or event in a database table.' },
          { term: 'Query', meaning: 'A request that retrieves records matching specified criteria from one or more tables.' },
          { term: 'One-to-many relationship', meaning: 'A relationship where one record in one table is linked to many records in another table.' },
        ],
        formulas: [
          { name: 'Select query criteria', latex: '\\text{Field} = \\text{"value"} \\; \\text{AND} \\; \\text{Field2} > 10', note: 'Criteria can combine conditions with AND / OR.' },
          { name: 'Database storage estimate', latex: '\\text{Size} \\approx \\text{records} \\times \\text{bytes per record}', note: 'Useful for estimating storage requirements.' },
        ],
        workedExamples: [
          {
            title: 'Designing a school library database',
            problem: 'A school library lends books to students. Describe two tables and the relationship between them.',
            steps: [
              'Students table: StudentID (primary key), FullName, YearGroup, Email.',
              'Loans table: LoanID (primary key), StudentID (foreign key), BookID, DateBorrowed, DateReturned.',
              'One student can have many loans, so Students → Loans is a one-to-many relationship.',
              'A Books table with BookID as primary key can store book details separately to avoid duplication.',
            ],
            answer: 'Students and Loans tables linked by StudentID as a foreign key in Loans, forming a one-to-many relationship.',
          },
        ],
        commonMistakes: [
          'Storing the same data repeatedly in one table instead of separating it into related tables.',
          'Choosing the wrong data type, such as storing a phone number as a number (leading zeros are lost).',
          'Confusing a query (retrieves data) with a report (presents data for a specific audience).',
        ],
        examTips: [
          'When designing a table, list fields with data types and underline the primary key.',
          'Link the purpose of each form, query or report to the user’s task, not just its technical features.',
        ],
      },
      questions: [
        mcq('easy', 'In a database table, what is a row called?', ['Field', 'Record', 'Query', 'Report'], 1, 'A row in a database table is a record, containing all the fields for one person, item or event.'),
        short('medium', 'Explain one way a database form can reduce data-entry errors.', 'A form can use drop-down lists or lookup fields so users choose from valid options instead of typing free text, which prevents spelling mistakes and invalid values. It can also include validation rules and input masks for dates or IDs.', [
          ['Drop-down list or restricted choices', ['drop-down', 'dropdown', 'list', 'lookup', 'choose']],
          ['Validation or input mask prevents invalid data', ['validation', 'input mask', 'range', 'format']],
        ]),
      ],
    }),
    topic({
      slug: 'web-design-and-multimedia',
      title: 'Web Design & Multimedia',
      summary: 'Plan accessible websites, write clean HTML and CSS, and choose multimedia elements that enhance communication.',
      estMinutes: 40,
      diagram: 'conceptMap',
      content: {
        overview: [
          'Effective websites start with the user: clear navigation, readable content, consistent styling and fast loading. Planning tools such as storyboards and site maps help organise the structure before coding.',
          'HTML provides the structure and content of a page; CSS controls its presentation. Good design also considers accessibility, responsive layouts and the appropriate use of images, audio and video.',
        ],
        keyPoints: [
          'HTML elements such as headings, paragraphs, lists, links and images define the structure of a page.',
          'CSS can be internal, external or inline; external stylesheets keep design consistent across pages and are easier to maintain.',
          'Accessibility includes alt text for images, sufficient colour contrast, clear headings and keyboard-navigable controls.',
          'Large multimedia files can slow page loading; compress images and choose formats suited to the purpose.',
        ],
        definitions: [
          { term: 'HTML', meaning: 'HyperText Markup Language, used to structure the content of web pages.' },
          { term: 'CSS', meaning: 'Cascading Style Sheets, used to control the layout and appearance of web pages.' },
          { term: 'Alt text', meaning: 'A text description of an image that is read by screen readers or shown if the image fails to load.' },
        ],
        formulas: [
          { name: 'Basic HTML structure', latex: '\\langle html\\rangle \\; \\langle head\\rangle \\ldots \\langle/head\\rangle \\; \\langle body\\rangle \\ldots \\langle/body\\rangle \\; \\langle/html\\rangle', note: 'Use semantic tags such as header, nav, main and footer.' },
          { name: 'CSS rule', latex: '\\text{selector} \\; \\{ \\; \\text{property}: \\text{value}; \\; \\}', note: 'For example: h1 { color: #286B4B; }' },
        ],
        workedExamples: [
          {
            title: 'Writing accessible HTML',
            problem: 'Write HTML for a navigation bar with links to Home, Subjects and Contact, and explain one accessibility feature you have included.',
            steps: [
              'Use a semantic <nav> element to identify the navigation region.',
              'Place links inside an unordered list for structure.',
              'Add a clear label or aria-label for assistive technology.',
            ],
            answer: '<nav aria-label="Main navigation"><ul><li><a href="index.html">Home</a></li><li><a href="subjects.html">Subjects</a></li><li><a href="contact.html">Contact</a></li></ul></nav>',
          },
        ],
        commonMistakes: [
          'Using tables for page layout instead of CSS.',
          'Forgetting alt attributes on images, which makes content inaccessible to screen-reader users.',
          'Using many different fonts and colours, which makes a site look cluttered and unprofessional.',
        ],
        examTips: [
          'When evaluating a website, comment on layout, navigation, readability, accessibility, loading speed and fitness for purpose.',
          'For HTML questions, close every tag and use lower-case tag names and quoted attribute values.',
        ],
      },
      questions: [
        mcq('easy', 'Which HTML attribute provides a text description of an image for screen readers?', ['src', 'href', 'alt', 'title'], 2, 'The alt attribute gives alternative text that describes the image when it cannot be seen.'),
        short('medium', 'Explain one advantage of using an external CSS file for a website.', 'An external stylesheet is stored separately and linked to every page, so changing one rule updates the appearance of the whole site consistently. It also keeps the HTML cleaner and allows the stylesheet to be cached by the browser, improving load times.', [
          ['Consistent styling across pages from one file', ['consistent', 'one file', 'all pages', 'single']],
          ['Easier maintenance or faster loading from caching', ['maintain', 'easier to change', 'cache', 'clean', 'reuse']],
        ]),
      ],
    }),
  ],
};
