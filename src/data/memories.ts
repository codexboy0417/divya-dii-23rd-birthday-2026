export interface MemoryItem {
  id: string;
  src: string;
  caption: string;
  subtitle: string;
  isArtCard?: boolean;
}

// Automatically loads ANY photo dropped into src/assets/memories/ (.jpg, .jpeg, .png, .webp, .avif)
const localMemoryModules = import.meta.glob<{ default: string }>(
  '../assets/memories/*.{png,jpg,jpeg,JPG,JPEG,PNG,webp,WEBP,avif,AVIF}',
  { eager: true }
);

const CURATED_CAPTIONS: Array<{ caption: string; subtitle: string }> = [
  { caption: 'On the Road & Smiling', subtitle: 'Sweetest Memories • Divya Dii' },
  { caption: 'Emerald Grace', subtitle: 'Radiant at 23 • Dec 26' },
  { caption: 'Lecture Hall Dreams', subtitle: 'Future Dr. Divya Tiwari' },
  { caption: 'White Coat Pride', subtitle: 'Class of 2026 • Medical Journey' },
  { caption: 'Clinical Skills Lab', subtitle: 'Dedication & Determination' },
  { caption: 'Winter Warmth', subtitle: 'December Birthday Magic' },
  { caption: 'Scrubs & Smiles', subtitle: 'OT & Hospital Rounds' },
  { caption: 'Born to Heal', subtitle: 'Future Dr. Divya • 23' },
  { caption: 'Simple Elegance', subtitle: 'Grace in Every Step' },
  { caption: 'Brother & Sister Bond', subtitle: 'Always in Your Corner' },
  { caption: 'Golden Afternoons', subtitle: 'Unforgettable Times Together' },
  { caption: 'Warmest Heart at Home', subtitle: 'Cherished Moments' },
  { caption: 'White Coat Sisterhood', subtitle: 'Medical College Memories' },
  { caption: 'Inside the Scrubs', subtitle: 'Calm Hands, Kind Soul' },
  { caption: 'Campus Friends Forever', subtitle: 'Final Year Squad • 2026' },
  { caption: 'Faith & Serenity', subtitle: 'Blessed Twenty-Third Year' },
  { caption: 'Evening Strolls', subtitle: 'Winter Lights & Laughter' },
  { caption: 'Proud Medico Moments', subtitle: 'Almost Official: Dr. Divya' },
  { caption: 'Festive Joy Together', subtitle: 'Family Warmth & Smiles' },
  { caption: 'Festival Lights & Family', subtitle: 'From Your Little Brother' },
  { caption: 'Pink Radiance', subtitle: 'Celebration & Traditions' },
  { caption: 'Busy Ward Breaks', subtitle: 'Hard Work Paying Off' },
  { caption: 'Starry Winter Nights', subtitle: 'December 26 Glow' },
  { caption: 'Family Celebrations', subtitle: 'Loved Beyond Words' },
  { caption: 'Quiet Moments at Home', subtitle: 'Always Shining Bright' },
  { caption: 'Standing Tall in White', subtitle: 'Future Healer • 2026' },
  { caption: 'Everyday Sunshine', subtitle: 'Pure Kindness' },
  { caption: 'Temple & Travel Days', subtitle: 'Smiles Across Miles' },
  { caption: 'Carefree Laughter', subtitle: 'Twenty-Three & Thriving' },
  { caption: 'Crimson & Gold Glow', subtitle: 'Graceful As Ever' },
  { caption: 'Sibling Memories', subtitle: 'Thank You for Everything, Dii' },
  { caption: 'Sweetest Throwback', subtitle: 'Through Every Chapter' },
  { caption: 'Wander & Wonder', subtitle: 'Golden Memories' },
  { caption: 'Heart Full of Love', subtitle: 'Happy 23rd, Divya Diya' },
  { caption: 'Together Always', subtitle: 'Unbreakable Family Bond' },
  { caption: 'Yellow Blooms & Smiles', subtitle: 'Brightest Days Ahead' },
  { caption: 'Soft Morning Light', subtitle: 'Peace & Happiness' },
  { caption: 'Celebrating Little Joys', subtitle: 'Birthday Sparkle' },
  { caption: 'Walking Into 23', subtitle: 'New Horizons Await' },
  { caption: 'Graduation Horizon', subtitle: 'Class of 2026 • Medical Pride' },
];

function prettifyFilename(path: string, index: number): { caption: string; subtitle: string } {
  const name = path.split('/').pop() ?? '';
  const base = name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();
  // Use warm curated captions for numbered/WhatsApp filenames
  if (!base || /^(memory\s*\d+|whatsapp.*|\d+)$/i.test(base)) {
    return CURATED_CAPTIONS[index % CURATED_CAPTIONS.length];
  }
  return {
    caption: base.replace(/\b\w/g, (c) => c.toUpperCase()),
    subtitle: 'Cherished Memory • Divya Dii',
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeEditorialArtCard(
  title: string,
  subtitle: string,
  accentA: string,
  accentB: string,
  motif: 'cake' | 'caduceus' | 'santa' | 'star' | 'heart' | 'grad'
): string {
  const motifs: Record<typeof motif, string> = {
    cake: `<g stroke="#E8C476" stroke-width="2" fill="none" opacity="0.85">
      <rect x="135" y="210" width="130" height="45" rx="6"/>
      <rect x="155" y="168" width="90" height="42" rx="6"/>
      <rect x="172" y="132" width="56" height="36" rx="5"/>
      <line x1="200" y1="108" x2="200" y2="132"/>
      <path d="M200 94 C207 104 205 112 200 112 C195 112 193 104 200 94 Z" fill="#E8C476"/>
    </g>`,
    caduceus: `<g stroke="#E8C476" stroke-width="2" fill="none" opacity="0.85">
      <circle cx="200" cy="145" r="34"/>
      <path d="M200 118 L200 225 M184 134 C170 144 176 164 200 172 C224 180 220 198 200 205" />
      <path d="M216 134 C230 144 224 164 200 172 C176 180 180 198 200 205" />
      <path d="M160 124 Q180 110 200 124 Q220 110 240 124" />
    </g>`,
    santa: `<g stroke="#E8C476" stroke-width="2" fill="none" opacity="0.85">
      <path d="M135 205 Q170 222 245 205 L265 182 Q245 185 225 180 L155 180 Z"/>
      <path d="M125 222 Q195 234 270 218"/>
      <circle cx="152" cy="136" r="6" fill="#E8C476"/>
      <circle cx="255" cy="120" r="3" fill="#E8C476"/>
      <circle cx="232" cy="148" r="2.5" fill="#E8C476"/>
    </g>`,
    star: `<g stroke="#E8C476" stroke-width="2" fill="none" opacity="0.85">
      <path d="M200 105 L214 152 L264 152 L223 181 L238 228 L200 199 L162 228 L177 181 L136 152 L186 152 Z"/>
      <circle cx="200" cy="172" r="68" stroke-dasharray="4 6" opacity="0.45"/>
    </g>`,
    heart: `<g stroke="#E8C476" stroke-width="2" fill="none" opacity="0.85">
      <path d="M110 175 L155 175 L170 142 L188 205 L206 128 L224 192 L238 175 L290 175"/>
      <circle cx="200" cy="175" r="74" stroke-opacity="0.3"/>
    </g>`,
    grad: `<g stroke="#E8C476" stroke-width="2" fill="none" opacity="0.85">
      <polygon points="200,120 272,152 200,184 128,152"/>
      <path d="M158 166 L158 202 Q200 222 242 202 L242 166"/>
      <line x1="258" y1="158" x2="258" y2="205"/>
      <circle cx="258" cy="210" r="5" fill="#E8C476"/>
    </g>`,
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${accentA}"/>
        <stop offset="100%" stop-color="${accentB}"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="38%" r="55%">
        <stop offset="0%" stop-color="#E8C476" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#080B14" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="400" height="500" fill="url(#bg)"/>
    <rect width="400" height="500" fill="url(#glow)"/>
    <rect x="20" y="20" width="360" height="460" rx="14" fill="none" stroke="#E8C476" stroke-opacity="0.35" stroke-width="1.2"/>
    <rect x="28" y="28" width="344" height="444" rx="10" fill="none" stroke="#E8C476" stroke-opacity="0.16" stroke-width="0.8"/>
    ${motifs[motif]}
    <text x="200" y="340" text-anchor="middle" fill="#FAF5EE" font-family="Georgia, serif" font-size="22" letter-spacing="1">${escapeXml(title)}</text>
    <text x="200" y="372" text-anchor="middle" fill="#E8C476" font-family="sans-serif" font-size="11" letter-spacing="3">${escapeXml(subtitle.toUpperCase())}</text>
    <line x1="150" y1="398" x2="250" y2="398" stroke="#E8C476" stroke-opacity="0.35" stroke-width="1"/>
    <text x="200" y="430" text-anchor="middle" fill="#E5D2B8" fill-opacity="0.65" font-family="sans-serif" font-size="10">DIVYA TIWARI • 23RD BIRTHDAY</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEFAULT_ART_MEMORIES: MemoryItem[] = [
  {
    id: 'art-1',
    src: makeEditorialArtCard('Twenty-Three Candles', 'December 26, 2026', '#151B32', '#090D18', 'cake'),
    caption: 'Twenty-Three & Radiant',
    subtitle: 'Celebrating Divya Dii • Dec 26',
    isArtCard: true,
  },
  {
    id: 'art-2',
    src: makeEditorialArtCard('Future Dr. Divya', 'Graduating Class of 2026', '#112826', '#091017', 'caduceus'),
    caption: 'Heart of a Healer',
    subtitle: 'Final Year Medical Milestone',
    isArtCard: true,
  },
];

export function getBundledMemories(): {
  memories: MemoryItem[];
  hasUserFiles: boolean;
} {
  const entries = Object.entries(localMemoryModules).sort(([a], [b]) =>
    a.localeCompare(b, undefined, { numeric: true })
  );

  if (entries.length === 0) {
    return { memories: DEFAULT_ART_MEMORIES, hasUserFiles: false };
  }

  const realPhotos: MemoryItem[] = entries.map(([path, mod], index) => {
    const filename = (path.split('/').pop() ?? '').toLowerCase();
    const { caption, subtitle } = prettifyFilename(path, index);
    return {
      id: `photo-${index}-${filename}`,
      src: mod.default,
      caption,
      subtitle,
      isArtCard: false,
    };
  });

  return { memories: realPhotos, hasUserFiles: true };
}
