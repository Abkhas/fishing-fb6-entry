// The day clock: a day starts at 05:00 and runs 24 hours in DAY_SECONDS, so the light,
// the phase and what bites all move as the player fishes. Pure functions, no state.

import { DAY_SECONDS, DAY_START_HOUR } from './config.js';

/** The hour of the day, as a float in [0, 24). */
export function hourAt(seconds) {
  return (DAY_START_HOUR + (seconds / DAY_SECONDS) * 24) % 24;
}

/** One of dawn, day, dusk, night, from the hour. */
export function phaseAt(seconds) {
  const hour = hourAt(seconds);
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

const PHASE_NAMES = { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };

export function phaseLabel(phase) {
  return PHASE_NAMES[phase] ?? 'Day';
}

/** HH:MM, zero padded. */
export function formatClock(seconds) {
  const hour = hourAt(seconds);
  const whole = Math.floor(hour);
  const minute = Math.floor((hour - whole) * 60);
  return `${String(whole).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** How bright the sky is: 1 at noon, 0 after dark, a smooth ramp between. */
export function lightAt(seconds) {
  const hour = hourAt(seconds);
  if (hour <= 5 || hour >= 20) return 0;
  if (hour < 8) return (hour - 5) / 3;
  if (hour > 17) return (20 - hour) / 3;
  return 1;
}
