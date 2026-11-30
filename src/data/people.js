// -----------------------------------------------------------------------------
// people.js — everyone in the building who can be talked to.
//
// Everyone except the Curator and Ioana-Teodora still has Lorem Ipsum
// dialogue. To fill one in: replace the strings in `greeting` and each
// `answer`, and change the `q` prompts to the questions they would want asked.
// Keep the shape: an array of paragraphs per answer, one line revealed per
// click.
//
// `role` is also what the People section of the page prints under the name.
//
// `appearance` uses exactly the same keys as the character creator, so you can
// design a colleague in the mirror and paste the object here. The ones below
// are placeholders. `patrol` is a loop of world coordinates. Keep the points
// inside the room and clear of furniture, since NPCs walk their route without
// collision checks. The library floor is at y = 7.
// -----------------------------------------------------------------------------

export const CURATOR = {
  id: 'curator',
  name: 'The Curator',
  role: 'Front of house',
  accent: '#f4d23c',
  position: [-10.6, 0, 16.2],
  facing: 0,
  // Deliberately outside every palette the creator offers: a plum coat, an
  // apron in lab green, and silver hair. Whatever a visitor builds for
  // themselves, the person behind the counter is unmistakably not one of them.
  appearance: {
    name: 'The Curator', skin: '#b87642', hairStyle: 'long', hairColor: '#f2ede2',
    coat: '#6e45b0', trousers: '#1b1b2a', accessory: 'apron', build: 'sturdy', height: 1.06,
  },
  greeting: [
    'Welcome to the Analogue Intelligence Lab.',
    'Walk with <b>W A S D</b> and drag with the mouse to look around. Hold <b>Shift</b> to run. On a phone, your left thumb walks and your right thumb looks. Objects are highlighted when you are close to them. Press <b>E</b> or tap one to read it.',
    'The Classroom is the door on your left. The open lectures are held there and anyone can attend. The double doors ahead lead to the Hall of Fame. The Research Lab is the long room to the west, and robotics and the studio share it. The Partners Room is to the east, and the library is up the stairs at the back of the hall.',
  ],
  questions: [
    {
      q: 'What is Analogue Intelligence?',
      answer: [
        'We study how software and intelligent systems are engineered, run and maintained when the code has to work with physical hardware, with people and with creative practice.',
        'The name refers to that physical side. We test our systems in real rooms as well as on benchmarks.',
      ],
    },
    {
      q: 'What is in the building?',
      answer: [
        'Six rooms. This lobby, the Classroom on the left, the Hall of Fame with our projects, the Research Lab to the west, the Partners Room to the east, and the library upstairs, which has one shelf for each of our four research areas.',
        'Each room stays dark until you walk into it.',
      ],
    },
    {
      q: 'Who works here?',
      answer: [
        'The group is multidisciplinary. It includes computer scientists, designers and artists, and we work with people from other fields when a problem needs them.',
        'Seven of us are somewhere in the building: in the lab, the hall, the classroom, the partners room and the library. Click on anyone to ask what they are working on.',
      ],
    },
    {
      q: 'Can I work or study with you?',
      answer: [
        'Yes. We supervise theses and projects, and we collaborate with researchers, companies and artists.',
        'The Partners Room, east of the hall, explains what we do, what we have built and how a collaboration starts. There is a desk at the end with our email address.',
      ],
      action: { label: 'Get in touch', href: 'mailto:m.verano.merino@vu.nl' },
    },
    {
      q: 'How do I get around?',
      answer: [
        '<b>W A S D</b> moves you relative to the camera. Drag to look around, scroll to zoom and hold <b>Shift</b> to run. <b>E</b> reads the object or talks to the person closest to you.',
        'Doors open when you walk up to them. The stairs in the back right corner of the Hall of Fame lead to the library.',
        '<b>C</b> lets you change how you look. <b>P</b> turns the pixel-art effect on and off, and <b>Q</b> lowers the graphics quality if the page runs slowly.',
      ],
    },
  ],
  farewell: 'Take your time. You can touch everything in here.',
};

/**
 * Placeholder dialogue, shared by everyone who has not written their own yet.
 * Replace a person's `...lorem()` with their own `greeting` and `questions`.
 */
function lorem() {
  return {
    greeting: [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    ],
    questions: [
      {
        q: 'What do you work on?',
        answer: [
          'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
          'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
        ],
      },
      {
        q: 'What do you do in the lab?',
        answer: ['Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.'],
      },
      {
        q: 'How did you end up here?',
        answer: [
          'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos.',
        ],
      },
    ],
  };
}

export const MEMBERS = [
  {
    id: 'member_mauricio',
    name: 'Mauricio Verano Merino',
    role: 'Assistant Professor, VU Amsterdam',
    accent: '#6f8bea',
    room: 'lab',
    appearance: {
      skin: '#b87642', hairStyle: 'crop', hairColor: '#3a2a1c',
      coat: '#2b4fd1', trousers: '#1b1b2a', accessory: 'none', build: 'regular', height: 1.04,
    },
    patrol: [[-46, 0, 3], [-54, 0, 3], [-55, 0, -4], [-47, 0, -5]],
    // ⚠ PLACEHOLDER — for Mauricio to write. The website link is real.
    ...lorem(),
    questions: [
      lorem().questions[0],
      {
        q: 'Where can I read your work?',
        answer: ['My publications and projects are on my personal website.'],
        action: { label: 'maveme.github.io', href: 'https://maveme.github.io/' },
      },
      lorem().questions[2],
    ],
  },

  {
    id: 'member_ioana',
    name: 'Ioana-Teodora',
    role: 'Teaching Assistant, Master AI UvA',
    accent: '#3fc8d8',
    room: 'lab',
    appearance: {
      skin: '#d99b6c', hairStyle: 'curls', hairColor: '#1c1712',
      coat: '#3fc8d8', trousers: '#16297a', accessory: 'glasses', build: 'regular', height: 1.0,
    },
    patrol: [[-19, 0, 4], [-24, 0, 3], [-24, 0, -5], [-19, 0, -6]],
    greeting: [
      'Hello. Please stay outside the tape on the floor, the flight cage is in use.',
      'I work on navigation for drones that have to fly through rooms where other things are moving.',
    ],
    questions: [
      {
        q: 'What are you working on?',
        answer: [
          'Mostly ZEPHYR. It is a navigation framework for drones with three modes: two potential fields, and a learned escape policy for when the two fields cancel each other out and the drone stops moving.',
          'The open problem is when to switch between the modes. If you wait until the drone is stuck, a moving scene has already changed. So the controller predicts the next few steps and switches based on that prediction.',
        ],
      },
      {
        q: 'Does it work?',
        answer: [
          'Partly. It has the best obstacle clearance and the smoothest paths of every configuration we tested, and the escape policy got the drone moving again every time it was triggered.',
          'Its overall success rate is not the highest of the set, and we report that. It is a trade-off between path quality and success rate.',
        ],
      },
      {
        q: 'How did you end up here?',
        answer: [
          'Through creative coding. I made generative art before I trained control policies, and both turned out to involve the same questions about how a system makes decisions.',
          'That overlap is what this group works on, so it was a good fit.',
        ],
      },
    ],
  },

  {
    id: 'member_banno',
    name: 'Banno',
    role: 'Junior Lecturer AI, VU Amsterdam',
    accent: '#f4d23c',
    room: 'classroom',
    appearance: {
      skin: '#c98a5a', hairStyle: 'crop', hairColor: '#1c1712',
      coat: '#f4d23c', trousers: '#3a3744', accessory: 'none', build: 'regular', height: 1.03,
    },
    // along the front of the classroom, between the board and the lectern
    patrol: [[-36.2, 0, 16.5], [-36.2, 0, 25.5]],
    ...lorem(),
  },

  {
    id: 'member_akshat',
    name: 'Akshat',
    role: 'Teaching Assistant, Master CS, VU Amsterdam and UvA',
    accent: '#2b4fd1',
    room: 'classroom',
    appearance: {
      skin: '#a8693e', hairStyle: 'crop', hairColor: '#1c1712',
      coat: '#16297a', trousers: '#1b1b2a', accessory: 'glasses', build: 'slim', height: 1.02,
    },
    // behind the desks, then down the aisle between the two rows
    patrol: [[-30, 0, 18.5], [-17, 0, 18.5], [-17, 0, 23.5], [-30, 0, 23.5]],
    ...lorem(),
  },

  {
    id: 'member_ahmad',
    name: 'Ahmad',
    role: 'Teaching Assistant, Master AI, VU Amsterdam',
    accent: '#9e6fd8',
    room: 'hall',
    appearance: {
      skin: '#d99b6c', hairStyle: 'crop', hairColor: '#1c1712',
      coat: '#4f6472', trousers: '#2c333d', accessory: 'beard', build: 'regular', height: 1.0,
    },
    // round the centre aisle of the Hall of Fame, between the plinths
    patrol: [[-4, 0, -1], [4, 0, -1], [4, 0, 7], [-4, 0, 7]],
    // An earlier draft had Ahmad say "I work on game development".
    ...lorem(),
  },

  {
    id: 'member_miruna',
    name: 'Miruna',
    role: 'Teaching Assistant, Master AI, VU Amsterdam',
    accent: '#c6a8ec',
    room: 'library',
    appearance: {
      skin: '#e8b98f', hairStyle: 'long', hairColor: '#3a2a1c',
      coat: '#9e6fd8', trousers: '#3a2466', accessory: 'scarf', build: 'slim', height: 0.97,
    },
    // the open floor of the library, between the two reading tables
    patrol: [[-4, 7, -23], [4, 7, -23], [4, 7, -15], [-4, 7, -15]],
    ...lorem(),
  },

  {
    id: 'member_pietro',
    name: 'Pietro',
    role: 'Bachelor AI, VU Amsterdam',
    accent: '#b9e3b0',
    room: 'partners',
    appearance: {
      skin: '#e0a878', hairStyle: 'curls', hairColor: '#5a3a22',
      coat: '#b9e3b0', trousers: '#16297a', accessory: 'headphones', build: 'regular', height: 1.01,
    },
    // round the meeting table in the Partners Room
    patrol: [[19, 0, -3], [22, 0, 4], [29, 0, 5], [29, 0, -3]],
    ...lorem(),
  },
];
