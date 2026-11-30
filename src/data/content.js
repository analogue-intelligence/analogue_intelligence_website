// -----------------------------------------------------------------------------
// content.js — everything the building can say.
//
// Geometry never holds copy. A room file places a drone and calls it
// 'ex_zephyr'; what the drone *says* lives here. Edit freely — nothing in
// world/ or ui/ needs to change when you rewrite a paragraph.
//
// ⚠ LINKS: these point at the analogue-intelligence org with the repository
// names the projects are most likely to use. Check them before you ship.
// FOUNDMUSIC has no link yet: add `action: { label, href }` when it has one.
// -----------------------------------------------------------------------------

import { SPONSORS, SPONSOR_PITCH } from './sponsors.js';

export const ORG = 'https://github.com/analogue-intelligence';
export const EMAIL = 'mailto:m.verano.merino@vu.nl';

/** The sponsor wall's text is written from the sponsor list, so it cannot drift. */
function sponsorLines() {
  const named = SPONSORS.map((s) => `${s.name} (${s.kind.toLowerCase()})`);
  const list = named.length > 1
    ? `${named.slice(0, -1).join(', ')} and ${named[named.length - 1]}`
    : named[0];
  return named.length
    ? `The lab is currently supported by ${list}.`
    : 'The wall is new and every tile on it is open.';
}

export const CATEGORIES = {
  vision: { label: 'The Lab', color: '#f2ecdc' },
  software: { label: 'Software Engineering', color: '#6f8bea' },
  ai: { label: 'Artificial Intelligence', color: '#9e6fd8' },
  robotics: { label: 'Robotics & Hardware', color: '#3fc8d8' },
  creative: { label: 'Creative Technology', color: '#b9e3b0' },
  people: { label: 'The Team', color: '#c6a8ec' },
  contact: { label: 'Get In Touch', color: '#f4d23c' },
};

// RESTBENCH and GUARDIAN were removed from the Hall of Fame at the author's
// request. To put either back: restore its entry here and add a row to EXHIBITS
// in world/rooms/hall.js — the plinth, spotlight and lamp are generated from
// that row, so nothing else needs touching.
// lb_espresso was removed: its floating label overlapped the Curator. To bring
// it back, restore the entry and the ctx.interact() call in rooms/lobby.js, but
// move the machine along the bar first.
//
// House style, the same as plain/copy.js: say the thing literally. No
// metaphors where a plain phrase exists, no flourishes, no dashes. `tag` (the
// chip over the object) describes the object you are looking at.
export const CONTENT = {
  // ======================================================= HALL OF FAME ====
  ex_zephyr: {
    category: 'robotics',
    title: 'ZEPHYR',
    tag: 'A quadrotor drone',
    subtitle: 'Zonal Escape and Potential Hybrid Routing',
    body: [
      'A navigation framework for drones flying through cluttered rooms where obstacles move. It has three modes. A Gaussian subharmonic potential field handles open space. An inverse-power field handles tight spaces. A reinforcement learning policy trained with PPO takes over when the drone gets stuck.',
      'Most of the work is in the controller that chooses the mode. A reactive Schmitt trigger switches too late when obstacles move, so the current version predicts the next few steps and switches based on that prediction.',
      'We compared six configurations. The full system has the smoothest paths and the most clearance from obstacles. The escape policy recovered the drone every time it was triggered, but it can only help once a stuck state has been detected, and detection is the slow part. No configuration was best on every measure.',
    ],
    action: { label: 'Read the code', href: `${ORG}/zephyr` },
  },

  ex_atlas: {
    category: 'ai',
    title: 'ATLAS',
    tag: 'A football',
    subtitle: 'Action Target Landscape Analysis System',
    body: [
      'A system that ranks every pass available to a football player. Each option is scored with four geometric penalties (triangle, vector, radius and direction) instead of one learned model.',
      'It was evaluated on StatsBomb event data from Euro 2020 and Euro 2024. The main metric is hit rate at three, and each penalty term was tested with ablations and a sensitivity analysis.',
      'Because every ranking is the sum of four numbers, a coach can see why one pass was ranked above another and check it on a diagram.',
    ],
    action: { label: 'Read the code', href: `${ORG}/atlas` },
  },

  ex_daedalus: {
    category: 'creative',
    title: 'DAEDALUS',
    tag: 'A plotted print on an easel',
    subtitle: 'Generating artwork from poems',
    body: [
      'A system that turns a poem into an image. The word embeddings of the poem are passed through a CPPN evolved with NEAT, and the output is rendered as vector artwork.',
      'Colour is chosen with CLIP. Each image is scored on colourfulness, balance and symmetry, using measures from the image aesthetics literature.',
      'The images in the paper were produced by the same pipeline and drawn on the lab\'s pen plotter.',
    ],
    action: { label: 'Read the code', href: `${ORG}/daedalus` },
  },

  ex_foundmusic: {
    category: 'creative',
    title: 'FOUNDMUSIC',
    tag: 'A speaker and a recorder',
    subtitle: 'Transforming found sounds with granular synthesis',
    body: [
      'A system that makes new soundscapes from everyday recordings. The recordings are cut into very short grains of sound, and each grain is described with DSP audio features.',
      'A Markov chain transition matrix then decides which grain follows which, and the grains are played back with granular synthesis. The aim is output that sounds varied while still coming from the original material.',
    ],
  },

  ex_origin: {
    category: 'vision',
    title: 'Analogue Intelligence Lab',
    tag: 'The lab\'s mark: nested squares',
    subtitle: 'Software engineering for creative and physical systems',
    body: [
      'A research group working between software engineering and creative computing. We study how intelligent systems are built, how they behave in the physical world, and how people understand them.',
      'Software, models, hardware and art are worked on by the same people rather than by separate teams. We are interested in systems that keep working in a real room, not only on a benchmark.',
      'The nested squares refer to Josef Albers, whose work showed that the same colour looks different depending on the colours around it.',
    ],
  },

  // ========================================================= ROBOTICS ======
  rb_arm: {
    category: 'robotics',
    title: 'The arm',
    tag: 'A six-axis robot arm',
    body: [
      'A robot arm is the cheapest way to test whether a control policy works outside simulation. A simulator accepts a plan that is almost right. A real gripper drops the object.',
      'Most of what we learn here is about that difference. Reward shaping that worked in a notebook, or a training curriculum that worked in simulation, often fails once real contact forces are involved.',
    ],
  },
  rb_quadruped: {
    category: 'robotics',
    title: 'Legged locomotion',
    tag: 'A four-legged robot, switched off',
    body: [
      'Walking robots have to stay balanced while every step shifts their weight. On a legged platform, reinforcement learning has to deal with balance, sensor latency and the torque limits of each motor, not only with the reward.',
    ],
  },
  rb_dronecage: {
    category: 'robotics',
    title: 'The flight cage',
    tag: 'A netted cage with drone parts',
    body: [
      'ZEPHYR is tested here against moving obstacles. Every scenario in the ablation study was first marked out with tape on this floor.',
      'The list of failure types on the whiteboard came from watching what looked like the same crash happen four times and realising it had four different causes.',
    ],
  },
  rb_bench: {
    category: 'robotics',
    title: 'The bench',
    tag: 'Soldering iron, parts and an oscilloscope',
    body: [
      'Every hardware project in the lab is built and repaired here before it goes on display. When the logs and the hardware disagree, we check the signals on the oscilloscope.',
    ],
  },

  // =========================================================== STUDIO ======
  st_plotter: {
    category: 'creative',
    title: 'The pen plotter',
    tag: 'A UUNA TEK pen plotter, drawing',
    body: [
      'DAEDALUS output is drawn here, on pen plotters supplied by UUNA TEK. A plotter shows problems a screen hides: lines that look fine on a monitor can merge or disappear at the width of a real pen.',
    ],
  },
  st_mediawall: {
    category: 'creative',
    title: 'The media wall',
    tag: 'Four screens',
    body: [
      'Real-time work: TouchDesigner patches, camera feeds and shader sketches. Most of the lab\'s creative research starts from an input signal, such as a camera or a microphone, and tests what a system can produce from it.',
    ],
  },
  st_easel: {
    category: 'creative',
    title: 'Generative prints',
    tag: 'Prints that were not selected',
    body: [
      'Each print here comes from a population of images that was scored, ranked and mostly discarded. An aesthetic fitness function encodes someone\'s taste as a formula. We hang the results to check whose taste it encoded.',
    ],
  },
  st_p5table: {
    category: 'creative',
    title: 'Teaching table',
    tag: 'Sketchbooks and laptops',
    body: [
      'Workshop material is kept here, including the p5.js random walker sessions we run for Processing Community Day.',
      'The random walker is a good first creative coding program. It is four lines long, and changing it leads straight to questions about probability distributions.',
    ],
  },

  // ========================================================== LIBRARY ======
  lib_software: {
    category: 'software',
    title: 'Software Engineering',
    tag: 'Books on software engineering',
    body: [
      'How to design, test and maintain systems that run for a long time and change often.',
      'Every other project in the building depends on this. The models, the robots and the art all run on software that has to be maintained.',
    ],
  },
  lib_ai: {
    category: 'ai',
    title: 'Artificial Intelligence',
    tag: 'Books on artificial intelligence',
    body: [
      'Models that learn from data and adapt to new situations.',
      'We focus on learning systems whose behaviour can still be explained after they are deployed outside the benchmark they were tested on.',
    ],
  },
  lib_robotics: {
    category: 'robotics',
    title: 'Robotics & Hardware',
    tag: 'Robotics manuals',
    body: [
      'Systems that move, sense and act in the physical world.',
      'When a system has to balance and handle objects, problems that did not show up in simulation become visible: timing, contact and motor limits.',
    ],
  },
  lib_creative: {
    category: 'creative',
    title: 'Creative Technology',
    tag: 'Sketchbooks',
    body: [
      'Generative art, computer vision and interaction design.',
      'We use these as research methods. A generative system is run as an experiment, and its output is treated as data, not only as an artwork.',
    ],
  },
  lib_theses: {
    category: 'vision',
    title: 'Theses and drafts',
    tag: 'Student theses',
    body: [
      'Student work at every stage, from first drafts to finished theses. We supervise theses and projects in all four research areas. The strongest ones usually start from a problem the student ran into themselves.',
    ],
    action: { label: 'Ask about a thesis', href: EMAIL },
  },
  lib_globe: {
    category: 'vision',
    title: 'How the lab works',
    tag: 'A globe',
    body: [
      'We work in small mixed teams, usually an engineer, a researcher and often an artist on the same problem.',
      'We build a rough working prototype early, because testing a prototype tells us more than writing a detailed proposal.',
    ],
  },

  // ============================================================ LOBBY ======
  lb_board: {
    category: 'contact',
    title: 'The lab is open',
    tag: 'A notice board',
    body: [
      'We take on students looking for a thesis or a project, researchers working on related questions, and collaborators from industry and the arts.',
      'If your work is related to ours, please get in touch.',
    ],
    action: { label: 'Get in touch', href: EMAIL },
  },
  lb_gramophone: {
    category: 'creative',
    title: 'Signal and sound',
    tag: 'A gramophone',
    body: [
      'The oldest signal-processing device in the building. A groove, a needle and a horn reproduce the sound with no software at all, and you can see every step of how it works.',
    ],
  },

  // ------------------------------------------------------- partners room ----
  pt_thesis: {
    category: 'contact', title: 'What we do', tag: 'The work',
    subtitle: 'Testing intelligent systems where they are used',
    body: [
      'We build and test intelligent systems in physical rooms, with real latency, physical contact and lighting that differs from what the model was trained on.',
      'Software, models, hardware and design are handled by the same group. Many failures happen where these parts connect, and a team that only works on one part does not see them.',
      'This is a good time for this work. Model capability is no longer the main limit in the field. Deployment and careful evaluation are. Physical experiments have also become cheap enough that a small group can run studies that used to need an industrial lab.',
    ],
  },
  pt_evidence: {
    category: 'contact', title: 'Track record', tag: 'Evidence',
    subtitle: 'What the group has delivered',
    body: [
      'Four projects are on display in the Hall of Fame, and the hardware they ran on is in the Research Lab: a drone navigation framework prepared for ICRA, a pass-ranking system evaluated on international match data, a generative art system submitted to an evolutionary computation venue, and a granular synthesis system for found sound.',
      'The group also supervises theses, teaches courses and runs a public workshop programme that is now in its twenty-fifth year. Our projects are delivered on schedule.',
      'We are part of the Faculty of Science at the Vrije Universiteit Amsterdam. Partners get access to the university\'s research infrastructure, ethics review and students.',
    ],
    action: { label: 'See the projects', href: '#hall' },
  },
  pt_people: {
    category: 'people', title: 'Who you work with', tag: 'The group',
    subtitle: 'You talk to the people doing the work',
    body: [
      'We are a small group inside a large university. The person who answers your first email is the person who will run the work. There is no account manager in between.',
      'Because the group is small, we take on a limited number of partnerships and give each one proper attention.',
      'The people in the building can tell you what they are working on. Click on anyone you meet.',
    ],
  },
  pt_directions: {
    category: 'contact', title: 'What support would fund', tag: 'Roadmap',
    subtitle: 'Three directions that are ready to start',
    body: [
      'Predictive control for changing environments: navigation that acts on where obstacles will be, not only where they are now. It works in simulation and is ready for longer hardware trials.',
      'Evaluation methods that separate real improvements in a model from changes in how the test set was sampled. The groundwork is done, and it needs funded researchers to continue.',
      'Creative computing as a research method: running generative systems as experiments that produce measurable results. The results exist and need to be written up and published.',
      'Each direction has a defined next step, so funding goes to a specific piece of work.',
    ],
  },
  pt_partnership: {
    category: 'contact', title: 'Ways to work together', tag: 'Partnership',
    subtitle: 'Five ways to start',
    body: [
      'You can bring us a problem from your own work. You can fund one of the directions above. You can co-supervise a student or offer a placement. You can commission an independent evaluation of a system you already have. Or you can visit.',
      'Each of these starts the same way: a conversation, then a small pilot that either side can stop, then a longer project if the pilot works. Partners see results early, are acknowledged by name, and help decide which questions we study.',
      'We publish what we find, including results where our own methods do worse. An independent evaluation is only useful if negative results are reported too.',
    ],
  },
  pt_sponsors: {
    category: 'contact', title: 'Our sponsors', tag: 'Sponsor wall',
    subtitle: 'Who funds and equips the lab',
    body: [
      sponsorLines(),
      'Sponsorship pays for three things: student projects, the hardware they run on, and the open lectures, which are free to attend.',
      'The empty tiles are open to new sponsors. A sponsor gets a tile on this wall and on the website, is acknowledged in the work it supports, and is welcome to visit.',
    ],
    action: { label: SPONSOR_PITCH.cta, href: `${EMAIL}?subject=Sponsoring%20the%20Analogue%20Intelligence%20Lab` },
  },
  pt_contact: {
    category: 'contact', title: 'Contact us', tag: 'Get in touch',
    subtitle: 'Send one email',
    body: [
      'Tell us who you are and what you are interested in. A few sentences is enough. We will tell you honestly whether there is something here for you and what a sensible first step would be.',
      'If you are not sure yet, you are welcome to visit the lab first.',
    ],
    action: { label: EMAIL.replace('mailto:', ''), href: EMAIL },
  },

  // ---------------------------------------------------------- the classroom --
  cl_open: {
    category: 'people', title: 'The open lecture series', tag: 'AI literacy',
    subtitle: 'A free talk every three to four weeks, open to anyone',
    body: [
      'Most people now use AI systems that nobody has explained to them, including many students of the subject. A full course would be too formal for most people to attend, and it would mainly reach people who were going to learn about it anyway.',
      'Instead we give one talk on one topic every three to four weeks. There is no registration, no prerequisite and no assessment. The first talk explains what a language model does when it writes: tokenisation, prediction, temperature, attention and alignment, in one hour and without starting from equations.',
      'We also want to give these talks outside the university, for people who are not students, for children, and for older people who use these tools without having had them explained.',
    ],
    action: { label: 'Ask to be told when', href: EMAIL },
  },
  cl_topics: {
    category: 'ai', title: 'What is on the board', tag: 'This month',
    subtitle: 'Tokenisation, prediction and temperature',
    body: [
      'A sentence split into tokens, four candidates for the next token with their probabilities, and an arrow showing how temperature makes the distribution flatter. That covers most of what a language model does when it writes.',
      'Each session covers one mechanism, drawn on the board, with time for questions. The goal is that everyone can explain the mechanism afterwards.',
    ],
  },
  cl_attend: {
    category: 'contact', title: 'Attending a lecture', tag: 'Practical',
    subtitle: 'Just come',
    body: [
      'Sessions are announced on this board and by email to anyone who has asked to be told. There is no list to join and nothing to pay.',
      'Planned topics: reinforcement learning, meaning how a system learns from the results of its actions rather than from examples. Version control and why it should be learned first. What continuous integration is for. And what happens to a model after training, which is where most of the practical work is.',
      'If you would like a lecture at a school, a library or a community centre, please ask. That is what the series is for.',
    ],
    action: { label: 'Get in touch', href: EMAIL },
  },
  cl_python: {
    category: 'software', title: 'Introduction to Python', tag: 'Taught course',
    subtitle: 'First-year programming',
    body: [
      'A first programming course, taught in Python. It covers variables, control flow, data structures, functions and object oriented programming, and it teaches students to read an error message calmly.',
      'It is a regular university course with enrolment, deadlines and grades. Many of the students with a project in the Hall of Fame took it first.',
    ],
  },
  cl_applied: {
    category: 'software', title: 'Applied Programming', tag: 'Taught course',
    subtitle: 'The second programming course',
    body: [
      'What to do once you can write code and a project no longer fits in one file: structuring it, testing it, putting it under version control, and handing it over to someone who did not write it.',
      'This is where programming becomes software engineering, and where many self-taught programmers learn the parts they skipped.',
    ],
  },

  welcome: {
    category: 'vision', title: 'Analogue Intelligence Lab', tag: 'Welcome',
    subtitle: 'You have arrived',
    body: [
      'Welcome to the Analogue Intelligence Lab.',
      'Inside there is a hall with the projects we have built, a lab where robotics and the studio share one floor, a classroom that anyone can attend, a room about partnerships and sponsors, and a library upstairs.',
      'You can read anything that is highlighted when you walk up to it, the same way you just read this sign.',
    ],
  },
};

export const TITLE = 'Analogue Intelligence Lab';
export const SUBTITLE = 'Software, AI and creative technology';
