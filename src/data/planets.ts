export interface BodyData {
  id: string;
  name: string;
  type: string;
  tagline: string;
  diameterKm: number;
  distanceMKm: number; // from the Sun
  distanceAU: number;
  orbitalPeriodDays: number;
  dayLength: string;
  moons: number;
  meanTempC: string;
  fact: string;
  colors: { light: string; base: string; dark: string; glow: string };
  ring?: { inner: number; outer: number; color: string; tilt: number };
  bands?: boolean;
  hasMoon?: boolean;
  /** world-space orbital radius inside the orrery (compressed, not to scale) */
  orbitR: number;
  /** world-space rendered radius */
  renderR: number;
  /** starting angular position (radians) so the map opens composed */
  startAngle: number;
}

export const SUN: BodyData = {
  id: "sun",
  name: "Sun",
  type: "G-type main-sequence star",
  tagline: "The gravitational anchor of the system",
  diameterKm: 1392700,
  distanceMKm: 0,
  distanceAU: 0,
  orbitalPeriodDays: 0,
  dayLength: "27 Earth days (equator)",
  moons: 0,
  meanTempC: "5,505°C surface",
  fact: "The Sun holds 99.86% of all mass in the Solar System — every planet, comet and asteroid shares the remaining 0.14%.",
  colors: { light: "#fff3c4", base: "#ffcf6e", dark: "#ff8a3d", glow: "#ffb347" },
  orbitR: 0,
  renderR: 26,
  startAngle: 0,
};

export const PLANETS: BodyData[] = [
  {
    id: "mercury",
    name: "Mercury",
    type: "Terrestrial planet",
    tagline: "Sun-scorched messenger of the inner system",
    diameterKm: 4879,
    distanceMKm: 57.9,
    distanceAU: 0.39,
    orbitalPeriodDays: 88,
    dayLength: "58.6 Earth days",
    moons: 0,
    meanTempC: "167°C",
    fact: "A Mercury year lasts just 88 days, yet from sunrise to sunrise takes 176 Earth days — two full orbits of the Sun.",
    colors: { light: "#cfc2b4", base: "#9c8f84", dark: "#544a42", glow: "#b8a998" },
    orbitR: 48,
    renderR: 5.2,
    startAngle: 0.6,
  },
  {
    id: "venus",
    name: "Venus",
    type: "Terrestrial planet",
    tagline: "A runaway greenhouse wrapped in acid clouds",
    diameterKm: 12104,
    distanceMKm: 108.2,
    distanceAU: 0.72,
    orbitalPeriodDays: 224.7,
    dayLength: "243 Earth days (retrograde)",
    moons: 0,
    meanTempC: "464°C",
    fact: "Venus spins backwards, so its Sun rises in the west — and one Venusian day outlasts its entire year.",
    colors: { light: "#f7dfae", base: "#e2bd7d", dark: "#9a7440", glow: "#f0cf92" },
    orbitR: 67,
    renderR: 8.2,
    startAngle: 2.9,
  },
  {
    id: "earth",
    name: "Earth",
    type: "Terrestrial planet",
    tagline: "The pale blue dot — our home world",
    diameterKm: 12742,
    distanceMKm: 149.6,
    distanceAU: 1.0,
    orbitalPeriodDays: 365.25,
    dayLength: "23.9 hours",
    moons: 1,
    meanTempC: "15°C",
    fact: "Earth is the only world known to host liquid surface water — oceans cover 71% of it and drive its living biosphere.",
    colors: { light: "#9fd0ff", base: "#3f7fc4", dark: "#173a6b", glow: "#6fb1f0" },
    orbitR: 88,
    renderR: 8.6,
    startAngle: 5.4,
    hasMoon: true,
  },
  {
    id: "mars",
    name: "Mars",
    type: "Terrestrial planet",
    tagline: "The rust-red frontier with polar ice caps",
    diameterKm: 6779,
    distanceMKm: 227.9,
    distanceAU: 1.52,
    orbitalPeriodDays: 687,
    dayLength: "24.6 hours",
    moons: 2,
    meanTempC: "−63°C",
    fact: "Mars shelters Olympus Mons, a volcano nearly 22 km tall — about two and a half Mount Everests stacked up.",
    colors: { light: "#f0a479", base: "#c65f3a", dark: "#6e2c17", glow: "#e07a4d" },
    orbitR: 111,
    renderR: 6.4,
    startAngle: 1.7,
  },
  {
    id: "jupiter",
    name: "Jupiter",
    type: "Gas giant",
    tagline: "King of the planets, shepherd of the belt",
    diameterKm: 139820,
    distanceMKm: 778.5,
    distanceAU: 5.2,
    orbitalPeriodDays: 4333,
    dayLength: "9.9 hours",
    moons: 95,
    meanTempC: "−108°C",
    fact: "The Great Red Spot is a storm wider than Earth that has been raging for at least 190 years — possibly centuries more.",
    colors: { light: "#f2d7ae", base: "#d29e69", dark: "#7d5230", glow: "#e8b984" },
    ring: undefined,
    bands: true,
    orbitR: 156,
    renderR: 19,
    startAngle: 4.2,
  },
  {
    id: "saturn",
    name: "Saturn",
    type: "Gas giant",
    tagline: "Ringed jewel of the outer system",
    diameterKm: 116460,
    distanceMKm: 1434,
    distanceAU: 9.58,
    orbitalPeriodDays: 10759,
    dayLength: "10.7 hours",
    moons: 146,
    meanTempC: "−139°C",
    fact: "Saturn is the least dense planet — at 0.69 g/cm³ it would float, if you could find a bathtub big enough.",
    colors: { light: "#f5e3b3", base: "#dfc08a", dark: "#8a6b3e", glow: "#eccf9a" },
    ring: { inner: 1.35, outer: 2.15, color: "#d8c08c", tilt: -0.42 },
    bands: true,
    orbitR: 200,
    renderR: 16.5,
    startAngle: 0.2,
  },
  {
    id: "uranus",
    name: "Uranus",
    type: "Ice giant",
    tagline: "The sideways world of methane haze",
    diameterKm: 50724,
    distanceMKm: 2871,
    distanceAU: 19.2,
    orbitalPeriodDays: 30687,
    dayLength: "17.2 hours (retrograde)",
    moons: 28,
    meanTempC: "−195°C",
    fact: "Uranus rolls around the Sun on its side — its axis is tipped 98°, so each pole gets 42 years of daylight, then 42 of night.",
    colors: { light: "#c8f0ef", base: "#7fd0d4", dark: "#3a7e88", glow: "#9fe0de" },
    ring: { inner: 1.5, outer: 1.75, color: "#9fd8d6", tilt: 1.35 },
    orbitR: 247,
    renderR: 12.4,
    startAngle: 3.6,
  },
  {
    id: "neptune",
    name: "Neptune",
    type: "Ice giant",
    tagline: "The windiest world at the edge of the map",
    diameterKm: 49244,
    distanceMKm: 4495,
    distanceAU: 30.1,
    orbitalPeriodDays: 60190,
    dayLength: "16.1 hours",
    moons: 16,
    meanTempC: "−201°C",
    fact: "Neptune's supersonic winds top 2,100 km/h — the fastest measured anywhere in the Solar System.",
    colors: { light: "#8fb0f5", base: "#4163cf", dark: "#1c2f7a", glow: "#6f8fee" },
    orbitR: 292,
    renderR: 12,
    startAngle: 2.2,
  },
];

export const ALL_BODIES: BodyData[] = [SUN, ...PLANETS];

export const SPEED_PRESETS = [1, 7, 30, 90, 365]; // simulated days per real second
export const DEFAULT_SPEED = 30;

export function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

export function formatPeriod(days: number): string {
  if (days <= 0) return "—";
  if (days < 1000) return `${Math.round(days)} days`;
  const years = days / 365.25;
  return `${years < 10 ? years.toFixed(1) : Math.round(years)} yr (${formatNumber(Math.round(days))} d)`;
}

export function formatMissionClock(days: number): string {
  const y = Math.floor(days / 365.25);
  const d = Math.floor(days % 365.25);
  return `Y${String(y).padStart(3, "0")} · D${String(d).padStart(3, "0")}`;
}
