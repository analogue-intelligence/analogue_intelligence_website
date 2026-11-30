// -----------------------------------------------------------------------------
// sponsors.js — who backs the lab.
//
// One list, read by both versions of the site: the Sponsors section of the
// page, and the sponsor wall in the Partners Room of the building.
//
// To add a sponsor, add an entry. `logo` is optional: give it a path to an SVG
// or PNG (put the file in assets/sponsors/) and the page shows the logo;
// without one the name is set in the display face instead. The wall in the
// building always uses the name, on a tile in `color`.
//
//   { name, short, kind, url, color, logo }
//
// `color` is one of: mint, violet, royal, cyan, yellow.
// Empty places on the wall and the page are filled with "your name here"
// tiles automatically, up to SLOTS.
// -----------------------------------------------------------------------------

export const SLOTS = 6;      // the most open places ever shown

export const SPONSORS = [
  {
    name: 'Vrije Universiteit Amsterdam',
    short: 'VU Amsterdam',
    kind: 'Host institution',
    url: 'https://vu.nl',
    color: 'royal',
  },
  {
    name: 'Network Institute',
    short: 'Network Institute',
    kind: 'Sponsor',
    url: 'https://networkinstitute.org',
    color: 'violet',
  },
  {
    name: 'UUNA TEK',
    short: 'UUNA TEK',
    kind: 'Pen plotters',
    url: 'https://uunatek.com',
    color: 'mint',
  },
];

export const SPONSOR_PITCH = {
  title: 'Sponsors',
  lead: 'These organisations fund the lab or supply its equipment. Sponsorship pays for student projects, hardware and the open lectures.',
  open: 'Your name here',
  openBody: 'Sponsor a student project, a piece of lab hardware or the open lecture series.',
  cta: 'Become a sponsor',
};
