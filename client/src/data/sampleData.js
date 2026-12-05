export const SAMPLE_SYLLABUS_TEXTS = {
  dbms: `CS301 - Database Management Systems
Unit 1: Introduction & ER Modeling
- Database System Architecture & Data Independence
- Entity-Relationship (ER) Model, Keys & Cardinality
- Relational Algebra & Relational Calculus

Unit 2: SQL & Normalization
- SQL Queries, Joins & Subqueries
- Functional Dependencies & Armstrong's Axioms
- Normalization (1NF, 2NF, 3NF, BCNF)

Unit 3: Transaction Management & Concurrency
- ACID Properties & Transaction States
- Concurrency Control (2PL, Timestamp Ordering)
- Deadlock Handling & Recovery Techniques (ARIES)

Unit 4: Indexing & Query Optimization
- B-Trees & B+ Trees Indexing
- Hashing Techniques (Static & Dynamic)
- Query Processing & Cost-Based Optimization`,

  os: `CS302 - Operating Systems
Unit 1: OS Overview & Process Management
- Process States & Process Control Block (PCB)
- CPU Scheduling Algorithms (FCFS, SJF, Round Robin)
- Inter-Process Communication (IPC) & Threads

Unit 2: Synchronization & Deadlocks
- Critical Section Problem & Semaphores
- Classic Synchronization Problems (Producer-Consumer, Dining Philosophers)
- Deadlock Prevention, Avoidance (Banker's Algorithm) & Detection

Unit 3: Memory Management
- Paging, Segmentation & TLB
- Virtual Memory & Demand Paging
- Page Replacement Algorithms (LRU, Optimal, FIFO) & Thrashing

Unit 4: Storage & File Systems
- Disk Scheduling Algorithms (SCAN, C-SCAN, SSTF)
- File Allocation Methods & Directory Structures`,
};

export const INITIAL_SYLLABUS = {
  subject: 'CS301 - Database Management Systems',
  units: [
    {
      unitNumber: 'Unit 1',
      unitTitle: 'Introduction & ER Modeling',
      topics: [
        { id: 'u1-t1', name: 'Database System Architecture & Data Independence', tag: 'exam' },
        { id: 'u1-t2', name: 'Entity-Relationship (ER) Model & Keys', tag: 'both' },
        { id: 'u1-t3', name: 'Relational Algebra', tag: 'exam' },
      ],
    },
    {
      unitNumber: 'Unit 2',
      unitTitle: 'SQL & Normalization',
      topics: [
        { id: 'u2-t1', name: 'SQL Joins & Subqueries', tag: 'career' },
        { id: 'u2-t2', name: 'Functional Dependencies', tag: 'exam' },
        { id: 'u2-t3', name: 'Normalization (1NF, 2NF, 3NF, BCNF)', tag: 'both' },
      ],
    },
    {
      unitNumber: 'Unit 3',
      unitTitle: 'Transactions & Concurrency',
      topics: [
        { id: 'u3-t1', name: 'ACID Properties in DBMS', tag: 'both' },
        { id: 'u3-t2', name: 'Two-Phase Locking (2PL)', tag: 'exam' },
        { id: 'u3-t3', name: 'Deadlock Handling in DBMS', tag: 'both' },
      ],
    },
    {
      unitNumber: 'Unit 4',
      unitTitle: 'Indexing & Query Optimization',
      topics: [
        { id: 'u4-t1', name: 'B+ Tree Indexing', tag: 'both' },
        { id: 'u4-t2', name: 'Hashing Techniques', tag: 'exam' },
        { id: 'u4-t3', name: 'Query Optimization', tag: 'career' },
      ],
    },
  ],
};

export const TAG_META = {
  exam: {
    id: 'exam',
    label: 'Exam-Important',
    emoji: '📝',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  career: {
    id: 'career',
    label: 'Career-Important',
    emoji: '💼',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  both: {
    id: 'both',
    label: 'Both',
    emoji: '⭐',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
};

export const SOURCE_META = {
  pdf: {
    id: 'pdf',
    short: 'Your PDF',
    label: 'From your PDF',
    badgeClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
  },
  gfg: {
    id: 'gfg',
    short: 'GFG',
    label: 'GeeksforGeeks',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  tp: {
    id: 'tp',
    short: 'TP',
    label: 'TutorialsPoint',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  },
  jt: {
    id: 'jt',
    short: 'Javatpoint',
    label: 'Javatpoint',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  },
  programiz: {
    id: 'programiz',
    short: 'Programiz',
    label: 'Programiz',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  },
  ai: {
    id: 'ai',
    short: 'AI',
    label: 'AI Synthesized',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },
};

export const MODE_META = [
  { id: 'exam', label: '📝 Exam' },
  { id: 'interview', label: '💼 Interview' },
];

export const LEVEL_META = [
  {
    id: 'weak',
    label: '🔴 Weak',
    activeClass: 'bg-rose-500/15 border-rose-500/50 text-rose-200',
    hint: {
      exam: 'Simple English, easy example and memory tip.',
      interview: 'Short answer to speak, basic questions and common mistakes.',
    },
  },
  {
    id: 'average',
    label: '🟡 Average',
    activeClass: 'bg-amber-500/15 border-amber-500/50 text-amber-200',
    hint: {
      exam: 'Standard university answer with proper structure.',
      interview: '60-second answer, code and likely questions.',
    },
  },
  {
    id: 'good',
    label: '🟢 Good',
    activeClass: 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200',
    hint: {
      exam: 'In-depth answer with finer details to score extra marks.',
      interview: 'Trade-offs, scenarios and hard follow-up questions.',
    },
  },
];

export const FORMAT_META = [
  { id: 'short', label: 'Short (2–5 marks)' },
  { id: 'long', label: 'Long (10–16 marks)' },
];
