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
];

export const PUBLICATIONS_COPY = {
  title: 'Publications',
  lead: 'Papers from the lab, newest first. Code is linked where it is public.',
  empty: 'The first papers are in preparation and will be listed here.',
};
