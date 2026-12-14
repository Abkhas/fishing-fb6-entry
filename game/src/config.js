// Every tuning number, colour and limit in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Where the sky meets the sea, where the near water surface sits, and where the pier starts. */
export const HORIZON_Y = 238;
export const SURFACE_Y = 306;
export const PIER_Y = 560;

/** The species, weakest first, and how much a perfect depth match boosts a rare one. */
export const SPECIES_ORDER = ['sardine', 'mackerel', 'bass', 'snapper', 'halibut', 'kingfish', 'tuna', 'swordfish', 'moonfin', 'tideking'];
export const SPECIES_RANGE = 0.35;

/** A day runs 24 in-game hours in this many real seconds. */
export const DAY_SECONDS = 240;
export const DAY_START_HOUR = 5;

/** How long the float sits under before the bite is missed, and how long a cast takes. */
export const BITE_WINDOW = 0.9;
export const CAST_TIME = 0.5;
export const CAST_MIN_DEPTH = 0.18;
export const CHARGE_SECONDS = 1.1;

/** How the fight ends: the line's limit is per line (gear.js); these end it on the other side. */
export const SLACK_LIMIT = 2.2;

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

export const PALETTE = {
  ink: '#0a1620',
  text: '#eaf4f6',
  muted: '#9db4bc',
  faint: 'rgba(234, 244, 246, 0.45)',
  panel: 'rgba(7, 19, 27, 0.86)',
  panelLine: 'rgba(170, 214, 226, 0.22)',
  gold: '#f2c14e',
  green: '#58c98a',
  red: '#e0604d',
  amber: '#e8a13c',
  line: 'rgba(232, 244, 246, 0.85)',
  wood: '#3a2a20',
  woodLight: '#55402f',
};
