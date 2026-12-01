export interface StopConfig {
  id: string;
  index: number;
  label: string;
  shortLabel: string;
  subtitle: string;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
  anchorPos: [number, number, number];
  nightFactor: number; // 0 = warm dawn/day, 1 = starry night
}

export interface ProjectItem {
  name: string;
  category: string;
  stack: string;
  summary: string;
}

export interface PhotoItem {
  src: string;
  alt: string;
  caption: string;
}

export const STOPS: StopConfig[] = [
  {
    id: 'world',
    index: 1,
    label: 'World / Hero',
    shortLabel: 'World',
    subtitle: 'Khmer Fantasy Floating Island',
    cameraPos: [0, 19, 38],
    targetPos: [0, 2.5, 0],
    anchorPos: [0, 14.2, -3.5],
    nightFactor: 0.0,
  },
  {
    id: 'origin',
    index: 2,
    label: 'Origin',
    shortLabel: 'Origin',
    subtitle: 'Machine Shop to Software',
    cameraPos: [-16.5, 6.2, 13.5],
    targetPos: [-11.5, 2.4, 7.5],
    anchorPos: [-11.5, 4.6, 7.5],
    nightFactor: 0.08,
  },
  {
    id: 'lab',
    index: 3,
    label: 'Creative Lab',
    shortLabel: 'Lab',
    subtitle: 'Late-Night Code & AI Film Craft',
    cameraPos: [16.5, 6.4, 13.0],
    targetPos: [11.5, 2.6, 7.0],
    anchorPos: [11.5, 4.8, 7.0],
    nightFactor: 0.25,
  },
  {
    id: 'projects',
    index: 4,
    label: 'Projects',
    shortLabel: 'Projects',
    subtitle: '7 Real Systems & AI Films',
    cameraPos: [-17.0, 6.8, -8.5],
    targetPos: [-11.5, 2.8, -6.5],
    anchorPos: [-11.5, 5.2, -6.5],
    nightFactor: 0.15,
  },
  {
    id: 'learning',
    index: 5,
    label: 'Learning',
    shortLabel: 'Learning',
    subtitle: 'Tools I Am Mastering Now',
    cameraPos: [16.5, 6.4, -8.5],
    targetPos: [11.5, 2.5, -6.5],
    anchorPos: [11.5, 4.8, -6.5],
    nightFactor: 0.2,
  },
  {
    id: 'prasat',
    index: 6,
    label: 'The Prasat — Vision',
    shortLabel: 'Prasat',
    subtitle: 'Five Golden Lotus-Bud Towers',
    cameraPos: [0, 8.8, 12.2],
    targetPos: [0, 7.2, -0.5],
    anchorPos: [0, 10.6, -0.5],
    nightFactor: 0.35,
  },
  {
    id: 'contact',
    index: 7,
    label: 'Night Gate — Contact',
    shortLabel: 'Night Gate',
    subtitle: 'Lanterns Lit Under the Stars',
    cameraPos: [0, 4.8, 25.5],
    targetPos: [0, 2.5, 16.5],
    anchorPos: [3.2, 6.0, 16.5],
    nightFactor: 1.0,
  },
];

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const photo = (file: string) => `${BASE}/photos/${file}`;

export const HERO_PHOTO: PhotoItem = {
  src: photo('photo_7_2026-11-30_15-07-23.jpg'),
  alt: 'Toch Sothak standing beside a warm yellow wall',
  caption: 'Toch Sothak — Builder & AI Film Creator',
};

export const ORIGIN_PHOTOS: PhotoItem[] = [
  {
    src: photo('photo_9_2026-11-30_15-07-23.jpg'),
    alt: 'Classroom session on IT fundamentals',
    caption: 'Early classroom days',
  },
  {
    src: photo('photo_10_2026-11-30_15-07-23.jpg'),
    alt: 'Classmates together in the IT classroom',
    caption: 'Learning side by side',
  },
  {
    src: photo('photo_5_2026-11-30_15-07-23.jpg'),
    alt: 'Walking down the STEP IT Academy hallway with friends',
    caption: 'STEP IT Academy hallway',
  },
  {
    src: photo('photo_8_2026-11-30_15-07-23.jpg'),
    alt: 'Class group photo at STEP IT Academy',
    caption: 'Class group',
  },
  {
    src: photo('photo_3_2026-11-30_15-07-23.jpg'),
    alt: 'Graduation celebration outdoors',
    caption: 'Graduation day',
  },
  {
    src: photo('photo_4_2026-11-30_15-07-23.jpg'),
    alt: 'Graduation group portrait with mentors and friends',
    caption: 'Mentors & graduates',
  },
  {
    src: photo('photo_11_2026-11-30_15-07-23.jpg'),
    alt: 'Selfie with a close friend',
    caption: 'Friends who walked the road',
  },
];

export const LAB_PHOTO: PhotoItem = {
  src: photo('photo_2_2026-11-30_15-07-23.jpg'),
  alt: 'Toch Sothak working on a laptop at night',
  caption: 'Late-night builds & AI film experiments',
};

export const CONTACT_PHOTOS: PhotoItem[] = [
  {
    src: photo('photo_6_2026-11-30_15-07-23.jpg'),
    alt: 'Looking up at the open sky',
    caption: 'Looking ahead',
  },
  {
    src: photo('photo_2026-11-30_15-09-33.jpg'),
    alt: 'Standing on a bridge under open clouds',
    caption: 'On the bridge',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    name: 'Moow Online',
    category: 'Backend & Platform',
    stack: 'PHP APIs · Flutter',
    summary: 'Online commerce & order platform powered by structured PHP APIs and mobile workflows.',
  },
  {
    name: 'ESS Online',
    category: 'HRMS System',
    stack: 'PHP APIs · Flutter',
    summary: 'Employee Self-Service portal for leave, attendance, and team operations.',
  },
  {
    name: 'DMS',
    category: 'Distribution',
    stack: 'PHP APIs · Mobile',
    summary: 'Distribution Management System tracking field orders, stock, and delivery.',
  },
  {
    name: 'Maxx POS Order',
    category: 'Point of Sale',
    stack: 'PHP APIs · Flutter',
    summary: 'Fast counter and mobile ordering system built for daily retail speed.',
  },
  {
    name: 'KhmerVerse Films',
    category: 'AI Cinema',
    stack: 'AI Film · Storytelling',
    summary: 'Original Khmer-inspired fantasy and heritage stories brought to life with AI cinema.',
  },
  {
    name: 'Pip Cartoons',
    category: '3D Animation',
    stack: 'AI Video · Narrative',
    summary: 'Playful 3D cartoon episodes crafted for young audiences and daily storytelling.',
  },
  {
    name: 'Financial Videos',
    category: 'Educational Media',
    stack: 'Motion · Remotion',
    summary: 'Clear, visual finance explainers turning complex money ideas into short stories.',
  },
];

export const LEARNING_TOOLS = [
  { name: 'Higgsfield', role: 'AI cinematography & motion control' },
  { name: 'KiriTTS', role: 'Natural voice & Khmer-friendly speech' },
  { name: 'Remotion', role: 'Programmatic video in React & code' },
  { name: 'MAGI-2', role: 'Next-gen video generation & continuity' },
  { name: 'Claude', role: 'Architecture, reasoning & story craft' },
  { name: 'ChatGPT', role: 'Ideation, scripting & rapid iteration' },
];

export const CONTACT_INFO = {
  email: 'tochsothak882@gmail.com',
  phone: '+855884788421',
  github: 'https://github.com/tochsothak',
  githubLabel: 'github.com/tochsothak',
  linkedin: 'https://linkedin.com/in/tochsothak',
  linkedinLabel: 'linkedin.com/in/tochsothak',
  telegram: 'https://t.me/TochSothak',
  telegramLabel: '@TochSothak',
};
