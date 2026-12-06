// The Last Lighthouse — config: canvas size, palette, hotspot geometry, dialogue.
// One scene: the lamp room of Kestrel Point lighthouse, on a foggy night.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PALETTE = {
  skyTop: '#0a1626',
  skyMid: '#12283f',
  skyLow: '#1e3a52',
  fogFar: '#2a4a63',
  fogNear: '#3a5a74',
  wall: '#22344a',
  wallDark: '#1a2839',
  floor: '#2c2118',
  floorLine: '#1d150e',
  wood: '#4a3421',
  woodDark: '#33241a',
  brass: '#c9a227',
  brassBright: '#f7c948',
  amber: '#ffb347',
  amberSoft: '#ffcf7d',
  redScarf: '#c0392b',
  maraRobe: '#2e4a6b',
  maraSkin: '#d9a986',
  pipWhite: '#e8e6df',
  pipGrey: '#9aa0a3',
  outline: '#2a1a2e',
  ink: '#e9e4d8',
  inkDim: '#aeb9c4',
  panel: '#0d1826',
  panelEdge: '#3d5a76',
};

export const DIALOG_MS = 5200;

// Hotspots: rect is the clickable area (generous, bigger than the drawn prop),
// walkX is where Mara stops before acting, label is the hover caption.
export const HOTSPOTS = [
  {
    id: 'lens',
    label: 'The great Fresnel lens',
    hover: 'Look at the great lens',
    rect: { x: 596, y: 84, w: 300, h: 330 },
    walkX: 560,
  },
  {
    id: 'chest',
    label: "The keeper's brass chest",
    hover: "Look at the keeper's chest",
    rect: { x: 968, y: 452, w: 252, h: 148 },
    walkX: 940,
  },
  {
    id: 'logbook',
    label: "Elias's logbook",
    hover: 'Read the logbook',
    rect: { x: 64, y: 448, w: 250, h: 150 },
    walkX: 330,
  },
  {
    id: 'oilcan',
    label: 'Oil can',
    hover: 'Take the oil can',
    rect: { x: 330, y: 470, w: 120, h: 120 },
    walkX: 400,
  },
  {
    id: 'radio',
    label: 'Ship radio — MV Halcyon',
    hover: 'Answer the Halcyon',
    rect: { x: 1004, y: 108, w: 168, h: 118 },
    walkX: 940,
  },
  {
    id: 'pip',
    label: 'Pip, the one-eyed gull',
    hover: 'Talk to Pip',
    rect: { x: 76, y: 84, w: 210, h: 130 },
    walkX: 300,
  },
];

export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Heavy, full. The lens drinks a lot on a night like this.' },
  key: { id: 'key', name: 'Brass Key', blurb: 'The winding key, warm from Elias’s chest.' },
};

// Every line of dialogue in the game, kept short: one to three lines each.
export const LINES = {
  intro: 'Dark. The Halcyon is due before midnight — and my light is out.',
  lensDark: 'Dark. The Halcyon is due before midnight — and my light is out.',
  lensOilOnly: 'Oil in. Now the key — one turn and the light lives again.',
  lensKeyOnly: 'The key fits. But the lens is dry as bone. It needs oil first.',
  lensLit: 'The beam turns, steady and bright. Kestrel Point is lit again.',
  lensOilDone: 'The lens already drinks its fill. It wants the key now.',
  oilTaken: 'Oil can. Heavy, full. The lens drinks a lot on a night like this.',
  oilAlready: 'The can is empty now. The lens drank it all.',
  logbook: 'First keeper Elias. “The key sleeps in my chest. The lock remembers my name.”',
  logbookAgain: 'Elias again: the lock remembers his name. E-L-I-A-S.',
  chestLocked: 'Three brass dials. A name, maybe? The logbook might know.',
  chestOpen:
    'Inside: the brass winding key — and a second note. “If you read this, the lamp went dark again. Do not blame yourself. Every keeper has darkened it once.”',
  chestEmpty: 'Empty now, but for Elias’s note. I will keep it.',
  keyTurn: 'One turn — the lens wakes.',
  radioDark: 'Halcyon to Kestrel Point — we see nothing but fog. Say again?',
  radioLit: 'Kestrel Point, we see your light! Steady as she goes. Thank you, keeper.',
  pipEarly: 'Pip clicks his beak. Three keepers he has outlasted — and he still waits for the light.',
  pipLit: 'Pip wheels around the beam, shrieking like a gull who just got his lighthouse back.',
  wrongKeyChest: 'That won’t work. The key turns a lamp, not a chest.',
  wrongOilChest: 'Oil on brass? Mara shakes her head — the chest wants a name, not oil.',
  wrongOnBook: 'The logbook holds words, not things.',
  wrongOnRadio: 'The radio wants a voice, not an object.',
  wrongOnPip: 'Pip eyes the offering, then looks away. Gulls take fish, not tools.',
  wrongOnLensKey: 'The key fits. But the lens is dry as bone. It needs oil first.',
  useNothing: 'Nothing in hand. Pick something up first.',
  ending:
    'The beam swings out over the black water. The Halcyon answers with her horn. Kestrel Point is lit again.',
};

export const OBJECTIVE = {
  start: 'Light the lamp before the Halcyon arrives.',
  oil: 'Oil found. The winding key is still missing.',
  key: 'Key found. Oil the lens, then turn the key.',
  ready: 'Oil and key in hand. Light the lamp!',
  lit: 'The Halcyon is safe. Kestrel Point is lit again.',
};
