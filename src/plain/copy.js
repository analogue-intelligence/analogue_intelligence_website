// -----------------------------------------------------------------------------
// copy.js — the text of the reading version.
//
// The page and the building state the same facts. The building's text is in
// data/content.js and is read one object at a time. This file is the page:
// people arrive with a question (what does the group work on, can I do a
// thesis here, who do I email) and want it answered quickly.
//
// It is separate from data/content.js so that either can be edited without
// changing the other. Every claim here also appears in content.js.
//
// House style for this file and for content.js:
//   1. Say the thing literally. No metaphors, no flourishes. If a plain phrase
//      exists, use it.
//   2. No dashes, and no colons except before a list.
//   3. Short sentences. If a sentence needs several commas, split it.
// -----------------------------------------------------------------------------

export const LAB = {
  name: 'Analogue Intelligence Lab',
  strap: 'Software engineering, artificial intelligence, robotics and creative technology',
  affiliation: 'Vrije Universiteit Amsterdam, Faculty of Science',
  intro: [
    'We study how intelligent systems are built and how they behave outside the simulator. The same people work on the software, the models, the hardware and the design.',
    'The group supervises theses, teaches programming courses, gives public lectures and works with partners from industry and the arts.',
  ],
};

export const SECTIONS = [
  {
    id: 'projects',
    nav: 'Projects',
    title: 'Projects',
    lead: 'Current projects. Each one has working code and evaluated results.',
    cols: 4,
    style: 'block',
    cards: [
      {
        kicker: 'Robotics',
        title: 'ZEPHYR',
        sub: 'Drone navigation among moving obstacles',
        body: 'A navigation framework with three modes. One potential field handles open space and a second handles tight spaces. A learned escape policy takes over when the drone is stuck. Tested in six configurations and prepared for ICRA.',
        action: { label: 'Read the code', href: 'zephyr' },
        accent: '#3fc8d8',
      },
      {
        kicker: 'Artificial intelligence',
        title: 'ATLAS',
        sub: 'Ranking passes in football from event data',
        body: 'Every available pass is scored with four geometric penalties instead of one learned model, so each ranking can be explained with four numbers. Evaluated on StatsBomb data from Euro 2020 and 2024.',
        action: { label: 'Read the code', href: 'atlas' },
        accent: '#9e6fd8',
      },
      {
        kicker: 'Creative technology',
        title: 'DAEDALUS',
        sub: 'Generating artwork from poems',
        body: 'The word embeddings of a poem are passed through a network evolved with NEAT and rendered as vector artwork. Colour comes from CLIP. Each image is scored on colourfulness, balance and symmetry.',
        action: { label: 'Read the code', href: 'daedalus' },
        accent: '#b9e3b0',
      },
      {
        kicker: 'Creative technology',
        title: 'FOUNDMUSIC',
        sub: 'New soundscapes from everyday recordings',
        body: 'Recordings are cut into very short grains and described with DSP audio features. A Markov chain decides which grain follows which, and granular synthesis plays them back as a new soundscape.',
        accent: '#b9e3b0',
      },
    ],
  },

  {
    id: 'research',
    nav: 'Research',
    title: 'Research areas',
    lead: 'Four areas. Most projects involve more than one of them, and the same people work across all four.',
    cols: 4,
    style: 'brief',
    cards: [
      {
        kicker: 'Creative technology',
        title: 'Creative technology',
        body: 'Generative systems, computer vision and interaction design, run as experiments that produce measurable results.',
        accent: '#b9e3b0',
      },
      {
        kicker: 'Software engineering',
        title: 'Software engineering',
        body: 'How systems are designed, tested and maintained when they have to run for a long time and change often.',
        accent: '#2b4fd1',
      },
      {
        kicker: 'Robotics',
        title: 'Robotics and hardware',
        body: 'Control, perception and motion on real machines, where timing, contact and motor torque limits decide what works.',
        accent: '#3fc8d8',
      },
      {
        kicker: 'Artificial intelligence',
        title: 'Artificial intelligence',
        body: 'Learning systems whose behaviour can still be explained after they are used outside the benchmark they were tested on.',
        accent: '#9e6fd8',
      },
    ],
  },

  // The entries are in data/publications.js.
  { id: 'publications', nav: 'Publications', style: 'publications' },

  {
    id: 'teaching',
    nav: 'Teaching',
    title: 'Teaching',
    lead: 'Two university courses, and an open lecture series that anyone can attend.',
    cols: 3,
    style: 'outline',
    cards: [
      {
        kicker: 'Course',
        title: 'Introduction to Python',
        sub: 'First-year programming',
        body: 'Variables, control flow, data structures, functions and object oriented programming. A regular university course with enrolment, deadlines and grades.',
        accent: '#2b4fd1',
      },
      {
        kicker: 'Course',
        title: 'Applied Programming',
        sub: 'The second programming course',
        body: 'What to do once a project no longer fits in one file. How to structure it, test it, put it under version control and hand it over to someone else.',
        accent: '#2b4fd1',
      },
      {
        kicker: 'Open lectures',
        title: 'Open lecture series',
        sub: 'Every three to four weeks, free, no registration',
        body: 'Each talk explains one mechanism and leaves time for questions. The first one explains what a language model does when it writes. We also give these talks outside the university.',
        action: { label: 'Ask to be told when', href: 'email' },
        accent: '#f4d23c',
      },
      {
        kicker: 'Summer course',
        title: 'Creative Code, Ink, and the Drawn Line',
        sub: 'Summer 2027',
        body: 'Creative coding sits at an unusual intersection, and this course is rare in offering it in a structured academic setting to a mixed audience. \nExplore the use of programming as a tool for artistic expression, visual exploration, and the creation of interactive and physical artefacts.',
        action: { label: 'More info', href: 'https://vu.nl/en/education/summerschool/creative-code-ink-and-the-drawn-line' },
        accent: '#9e6fd8',
      },
    ],
  },

  {
    id: 'people',
    nav: 'People',
    title: 'People',
    lead: 'We work in small teams, usually an engineer, a researcher and an artist on the same problem. The person who answers your first email is the person who runs the work.',
    cols: 4,
    style: 'people',
    open: { title: 'Join the lab', body: 'Thesis students and collaborators are welcome.' },
  },

  { id: 'sponsors', nav: 'Sponsors', style: 'sponsors', cols: 3 },

  {
    id: 'partners',
    nav: 'Work with us',
    title: 'Working with us',
    lead: 'We take on a limited number of partnerships so that we can give each one proper attention.',
    cols: 2,
    style: 'plainlist',
    cards: [
      {
        kicker: 'What we do',
        title: 'We test systems where they are used',
        body: 'We build and test intelligent systems in physical rooms, with real latency, physical contact and lighting that differs from the training data. Many failures happen where software, models, hardware and design connect. A group that works on all four can find them.',
        accent: '#f2ecdc',
      },
      {
        kicker: 'Track record',
        title: 'What we have delivered',
        body: 'Four projects with working code and evaluated results, supervised theses, taught courses and a public workshop programme in its twenty-fifth year. The group is part of the Vrije Universiteit Amsterdam, so partners get access to research infrastructure, ethics review and students.',
        accent: '#f2ecdc',
      },
      {
        kicker: 'Open directions',
        title: 'Three directions ready to start',
        body: 'Predictive control for changing environments. Evaluation methods that separate real improvements from changes in how a test set was sampled. Creative computing as a research method. Each one has results and a defined next step.',
        accent: '#f2ecdc',
      },
      {
        kicker: 'Ways in',
        title: 'How a partnership starts',
        body: 'Bring a problem from your own work, fund one of the directions above, co-supervise a student, commission an independent evaluation, or visit. Each starts with a conversation and then a small pilot that either side can stop. We publish what we find, including results where our own methods do worse.',
        accent: '#f2ecdc',
      },
    ],
  },
];

export const CONTACT = {
  title: 'Contact',
  body: [
    'We take on students looking for a thesis or a project, researchers working on related questions, and collaborators from industry and the arts.',
    'Write a few sentences about who you are and what you are interested in. We will tell you honestly whether there is something here for you and what a sensible first step would be.',
  ],
};
