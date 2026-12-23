// -----------------------------------------------------------------------------
// publications.js — the Publications section of the page.
//
// One entry per paper, newest first. Only `title` is required. Fields that are
// left out are simply not printed, so an entry can start as a title and a
// status and be filled in as the paper moves along.
//
//   {
//     title:   'Full paper title',
//     authors: 'A. Author, B. Author',
//     venue:   'ICRA 2027',
//     year:    2027,
//     status:  'Published' | 'Accepted' | 'Submitted' | 'In preparation',
//     project: 'ZEPHYR',          // optional, shown as a label
//     area:    'robotics',        // software | ai | robotics | creative (sets the colour)
//     links:   [{ label: 'PDF', href: 'https://…' }, { label: 'Code', href: 'https://…' }],
//   }
//
// ⚠ The two entries below only use what the rest of the site already says
// about these projects. Replace the working titles with the real paper titles,
// and add authors, venue and links before this goes live.
// -----------------------------------------------------------------------------

import { ORG } from './content.js';

export const PUBLICATIONS = [
  {
    title: 'ZEPHYR: Zonal Escape and Potential Hybrid Routing for UAV navigation in dynamic environments',
    venue: 'ICRA',
    status: 'In preparation',
    project: 'ZEPHYR',
    area: 'robotics',
    links: [{ label: 'Code', href: `${ORG}/zephyr` }],
  },
  {
    title: 'Distilling Software-Based Art from Source Code Repositories',
    venue: 'BENEVOL 26',
    status: 'Published',
    project: 'SOFTWARE-BASED_ART',
    area: 'creative-computing',
    links: [{ label: 'Page', href: 'https://maveme.github.io/publications/2026-benevol/' }],
  },
  {
    title:
      'Fine-Tuning or RAG? An Empirical Evaluation of Text-to-Cypher Translation for Code Graph Analysis',
    venue: 'SCAM 26',
    status: 'Published',
    project: 'CODE_GRAPHS', // TODO: confirm project key
    area: 'software-engineering',
    links: [
      { label: 'DOI', href: '10.1109/SCAM71261.2026.00022}' },
      { label: 'Preprint', href: 'https://maveme.github.io/assets/pdfs/scam26-fineTuningLLMs.pdf' },
    ],
  },
  {
    title:
      'The Clash of Codes: From Peer-to-Peer Duplication to AI-Generation in Introductory Programming Assignments',
    venue: 'ICSE-SEET 26',
    status: 'Published',
    project: 'GENAI_CS1', // TODO: confirm project key
    area: 'software-engineering-education',
    links: [
      { label: 'DOI', href: 'https://doi.org/10.1145/3786580.3786955' },
      { label: 'Preprint', href: 'https://maveme.github.io/assets/pdfs/SEET_26___GPT_Analysis.pdf' },
    ],
  },
  {
    title: 'GhostEditor: Versioning Creative Coding Sessions',
    venue: 'SEGA-FSE 26',
    status: 'Published',
    project: 'GHOST_EDITOR',
    area: 'creative-computing',
    links: [{ label: 'Preprint', href: 'https://maveme.github.io/assets/pdfs/sega26-ghost.pdf' }],
  },
  {
    title:
      'The Ecosystem of Open-Source Music Production Software -- A Mining Study on the Development Practices of VST Plugins on GitHub',
    venue: 'MSR 25',
    status: 'Published',
    project: 'MUSIC',
    area: 'software-engineering',
    links: [
      { label: 'DOI', href: 'https://doi.org/10.1109/MSR66628.2025.00085' },
      { label: 'Preprint', href: 'https://maveme.github.io/assets/pdfs/MSR25_VST_Plugins.pdf' }
    ],
  },
  {
    title: 'The Art of Creating Code-Based Artworks',
    venue: 'CHI 23',
    status: 'Published',
    project: 'SOFTWARE-BASED_ART', // TODO: confirm project key
    area: 'creative-computing',
    links: [
      { label: 'DOI', href: 'https://doi.org/10.1145/3544549.3585743' }
    ],
  },
  {
    title: 'Making the Invisible Visible in Computational Notebooks',
    venue: 'VL/HCC 22',
    status: 'Published',
    project: 'PROGRAMMING', // TODO: confirm project key
    area: 'end-user-programming',
    links: [
      { label: 'DOI', href: 'https://doi.org/10.1109/VL/HCC53370.2022.9833148' },
      { label: 'Preprint', href: 'https://maveme.github.io/assets/pdfs/invisible2022.pdf' }],
  },
];

export const PUBLICATIONS_COPY = {
  title: 'Publications',
  lead: 'Papers from the lab, newest first. Code is linked where it is public.',
  empty: 'The first papers are in preparation and will be listed here.',
};
