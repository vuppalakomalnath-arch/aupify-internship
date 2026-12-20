import type { GuideArticle } from '@/types/domain';

function guideId(n: number): string {
  return `60000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
}

export const GUIDES: GuideArticle[] = [
  {
    id: guideId(1),
    slug: 'student-study-desk-setup',
    title: 'How to set up a productive student study desk',
    directAnswer:
      'Start with a compact desk (around 100 × 60 cm) placed near natural light, add one focused task lamp on the opposite side of your writing hand, keep only current textbooks on the tabletop, and add an external 24-inch display if you frequently split notes and lectures.',
    sections: [
      {
        heading: '1. Right-size the desk for your room',
        paragraphs: [
          'Most bedrooms and hostels cannot comfortably absorb a 160 cm office desk. A 100 × 60 cm footprint leaves walkway clearance while still fitting a laptop, notebook, and single monitor.',
        ],
        bullets: [
          'Leave at least 75 cm behind the desk edge for chair pull-back.',
          'Place the desk perpendicular to a window when possible to minimize screen glare.',
        ],
      },
      {
        heading: '2. Lighting opposite your dominant hand',
        paragraphs: [
          'If you write with your right hand, position an adjustable desk lamp on the rear-left corner so your hand does not cast a shadow over your notes. Mirror this arrangement if you are left-handed.',
        ],
      },
      {
        heading: '3. Keep the active surface minimal',
        paragraphs: [
          'Store chargers, highlighters, and cables inside a small organizer kit or wall pegboard rather than spreading them across the surface. A wool-felt mat helps visually anchor your study zone.',
        ],
      },
    ],
    authorName: 'DESKORA Editorial Desk',
    editorName: 'Sample Guide Review Team',
    assumptionsLimitations:
      'Recommendations reflect general space-planning heuristics based on DESKORA desk dimensions. They do not constitute medical, vision, or occupational health advice.',
    relatedProductSlugs: [
      'kono-compact-desk',
      'forma-minimal-chair',
      'clearview-24-ips-display',
      'draftsman-architect-lamp',
      'felt-desk-mat-pen-kit',
    ],
    isPublished: true,
    seoTitle: 'How to Set Up a Productive Student Study Desk — DESKORA',
    seoDescription:
      'Practical room-sizing, lighting placement, and clutter-free layout tips for setting up a calm student study desk.',
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-19',
    readingTimeMinutes: 4,
  },
  {
    id: guideId(2),
    slug: 'software-developer-workspace',
    title: 'How to arrange a software developer workspace',
    directAnswer:
      'Anchor your desk around a 140 × 70 cm tabletop, a sharp 27-inch QHD monitor (or dual displays if desk width is 120 cm+), a laptop stand beside it for reference windows, a compact TKL keyboard to widen mouse space, and a screen-mounted light bar.',
    sections: [
      {
        heading: '1. Prioritize vertical text clarity over extreme width',
        paragraphs: [
          'Code editors, logs, and pull requests benefit from crisp vertical resolution. A 27-inch 2560 × 1440 IPS screen offers comfortable scaling without requiring an overly deep desk.',
        ],
      },
      {
        heading: '2. Pair a tenkeyless keyboard with quiet cable routing',
        paragraphs: [
          'Removing the numeric keypad shifts your mouse inward, opening room for notebooks or a coffee mug. An under-desk cable tray keeps laptop docks and power bricks off the floor.',
        ],
      },
      {
        heading: '3. Manage contrast during evening coding',
        paragraphs: [
          'A monitor light bar lights the keyboard and notes without putting reflections onto a matte screen — especially helpful if you prefer a dark studio room theme.',
        ],
      },
    ],
    authorName: 'DESKORA Editorial Desk',
    editorName: 'Sample Guide Review Team',
    assumptionsLimitations:
      'Layout suggestions assume standard laptop and monitor footprints in 120–160 cm spaces.',
    relatedProductSlugs: [
      'sora-standard-desk',
      'clearview-27-qhd-display',
      'lift-aluminum-laptop-stand',
      'tactile-tkl-keyboard',
      'beam-monitor-light-bar',
      'under-desk-cable-tray',
    ],
    isPublished: true,
    seoTitle: 'How to Arrange a Software Developer Workspace — DESKORA',
    seoDescription:
      'A practical layout guide covering desk depth, monitor scaling, TKL keyboards, and cable routing for developers.',
    publishedAt: '2026-12-02',
    updatedAt: '2026-12-19',
    readingTimeMinutes: 5,
  },
  {
    id: guideId(3),
    slug: 'beginner-video-editor-equipment',
    title: 'What equipment does a beginner video editor need?',
    directAnswer:
      'Beyond your computer, start with a reliable wide screen (27-inch QHD or 34-inch ultrawide), closed-back headphones for clean dialogue checks, a sturdy 140–160 cm desk, comfortable daily seating, and simple cable management before upgrading to speakers or control surfaces.',
    sections: [
      {
        heading: '1. Essentials first, accessories later',
        paragraphs: [
          'You do not need acoustic foam walls or expensive reference monitors on day one. A matte IPS display with room for your timeline plus closed-back wired headphones covers 90% of beginner edits.',
        ],
      },
      {
        heading: '2. Leave room for drives and playback gear',
        paragraphs: [
          'Editing setups accumulate external SSDs, card readers, and audio interfaces quickly. Aim for at least 140 cm of desk width (or 160 cm if adding stereo nearfield speakers).',
        ],
      },
      {
        heading: '3. Watch ambient lighting behind your screen',
        paragraphs: [
          'Keep direct sunlight off your panel. A dimmable warm lamp or monitor light bar helps prevent stark contrast in darker rooms.',
        ],
      },
    ],
    authorName: 'DESKORA Editorial Desk',
    editorName: 'Sample Guide Review Team',
    assumptionsLimitations:
      'Color-grading accuracy varies by panel calibration and software settings; verify display specs for professional color work.',
    relatedProductSlugs: [
      'vera-standing-desk',
      'horizon-34-ultrawide-display',
      'studio-headphones',
      'nearfield-desk-speakers',
      'under-desk-cable-tray',
    ],
    isPublished: true,
    seoTitle: 'Beginner Video Editor Desk Equipment Guide — DESKORA',
    seoDescription:
      'Prioritized desk equipment checklist for beginner video editors: screens, headphones, desk sizing, and upgrades.',
    publishedAt: '2026-12-03',
    updatedAt: '2026-12-19',
    readingTimeMinutes: 5,
  },
  {
    id: guideId(4),
    slug: 'compact-home-office-plan',
    title: 'How to plan a compact home office',
    directAnswer:
      'Work vertically instead of horizontally: choose a 100 × 60 cm desk, swap heavy speaker/lamp bases for a monitor arm or screen light bar, mount a steel pegboard on the back wall, and pick light matte finishes that visually open up the corner.',
    sections: [
      {
        heading: '1. Measure clearance before buying furniture',
        paragraphs: [
          'Measure door swings, wardrobe drawers, and chair pull-back depth before selecting a desk. A 100 cm width feels calm where a 140 cm desk blocks movement.',
        ],
      },
      {
        heading: '2. Clear the tabletop footprint',
        paragraphs: [
          'Every item clamped to the edge or mounted to the wall returns usable surface area for writing, lunch, or a laptop.',
        ],
      },
    ],
    authorName: 'DESKORA Editorial Desk',
    editorName: 'Sample Guide Review Team',
    assumptionsLimitations:
      'Compact layout rules assume single-occupant desks and wall mounting allowed by your tenancy agreement.',
    relatedProductSlugs: [
      'kono-compact-desk',
      'pivot-single-monitor-arm',
      'modular-wall-pegboard',
      'beam-monitor-light-bar',
    ],
    isPublished: true,
    seoTitle: 'How to Plan a Compact Home Office — DESKORA',
    seoDescription:
      'Space-saving desk sizing, vertical storage, and glare-free lighting tips for small bedrooms and apartments.',
    publishedAt: '2026-12-04',
    updatedAt: '2026-12-19',
    readingTimeMinutes: 4,
  },
  {
    id: guideId(5),
    slug: 'choose-a-monitor-for-desk-setup',
    title: 'How to choose a monitor for a desk setup',
    directAnswer:
      'Match screen size to desk depth: 24-inch FHD fits 60 cm compact desks, 27-inch QHD suits most 70 cm standard desks for code and design, and 34-inch ultrawide works best on desks 140 cm or wider where you want side-by-side windows without a bezel gap.',
    sections: [
      {
        heading: '1. Size and desk depth belong together',
        paragraphs: [
          'Sitting too close to a very large monitor forces unnecessary head turning. Measure the distance from your seated eyes to the back edge of the desk before ordering.',
        ],
      },
      {
        heading: '2. Check VESA mount compatibility',
        paragraphs: [
          'If you plan to reclaim tabletop space later with a single or dual monitor arm, confirm the display supports standard 75 × 75 or 100 × 100 mm VESA mounting.',
        ],
      },
    ],
    authorName: 'DESKORA Editorial Desk',
    editorName: 'Sample Guide Review Team',
    assumptionsLimitations:
      'Guidance covers general sizing and workspace layout using DESKORA sample monitor specs; refresh rate needs depend on your specific software or games.',
    relatedProductSlugs: [
      'clearview-24-ips-display',
      'clearview-27-qhd-display',
      'horizon-34-ultrawide-display',
      'pivot-single-monitor-arm',
    ],
    isPublished: true,
    seoTitle: 'How to Choose a Monitor for Your Desk Setup — DESKORA',
    seoDescription:
      'Compare 24-inch, 27-inch QHD, and 34-inch ultrawide monitors matched to desk depth and VESA mounting.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-19',
    readingTimeMinutes: 4,
  },
  {
    id: guideId(6),
    slug: 'organize-a-left-handed-workspace',
    title: 'How to organize a left-handed workspace',
    directAnswer:
      'Place your mouse and notebook clearance on the left side of a compact keyboard, position your task lamp on the rear-right corner to keep writing shadows out of your way, and choose a symmetrical mouse or reversible desk layout so nothing locks you into right-handed defaults.',
    sections: [
      {
        heading: '1. Start with a mirrored baseline — then customize freely',
        paragraphs: [
          'In DESKORA Studio, switching the starting layout preset to Left-handed moves the mouse to the left, shifts the desk lamp to the rear-right, and leaves every object unlocked so you can still tweak positions freely.',
        ],
      },
      {
        heading: '2. Avoid unnecessary numpad offset',
        paragraphs: [
          'Full-size keyboards put the numeric pad on the right, which can be fine for left-handed mouse users — or a TKL keyboard keeps both shoulders evenly balanced on compact desks.',
        ],
      },
    ],
    authorName: 'DESKORA Editorial Desk',
    editorName: 'Sample Guide Review Team',
    assumptionsLimitations:
      'Handedness presets are convenience starting points only and make no clinical or ergonomic claims.',
    relatedProductSlugs: [
      'compact-travel-mouse',
      'tactile-tkl-keyboard',
      'draftsman-architect-lamp',
      'nord-l-corner-desk',
    ],
    isPublished: true,
    seoTitle: 'How to Organize a Left-Handed Workspace — DESKORA',
    seoDescription:
      'Practical mirrored mouse, lamp, keyboard, and desk-layout tips for setting up a comfortable left-handed desk.',
    publishedAt: '2026-12-06',
    updatedAt: '2026-12-19',
    readingTimeMinutes: 3,
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
