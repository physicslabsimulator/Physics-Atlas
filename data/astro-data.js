/* Reference data for the solar-system close-up. Update this one file when better values are published.
   To refresh: check each source below, change the number, and change `asOf`. Nothing else needs editing. */
window.ASTRO = {
  asOf: '2026-12',
  sources: [
    { what: 'Planet sizes, masses, surface gravity, atmospheres', who: 'NASA Planetary Fact Sheet (nssdc.gsfc.nasa.gov/planetary/factsheet)', checked: '2026-12' },
    { what: 'Orbital elements (a, e, mean longitude, longitude of perihelion), epoch J2000', who: 'NASA/JPL "Keplerian elements for approximate positions of the major planets" (ssd.jpl.nasa.gov/planets/approx_pos.html)', checked: '2026-12' },
    { what: 'Distance to the galactic centre, 8.178 kpc', who: 'GRAVITY Collaboration (ESO), Astronomy & Astrophysics 625, L10 (2019)', checked: '2026-12' },
    { what: 'Circular speed of the Sun about the galactic centre, about 230 km/s', who: 'Reid et al. 2019 (Astrophysical Journal 885, 131); Gaia (ESA) results', checked: '2026-12' },
    { what: 'Solar radius, luminosity, solar constant', who: 'IAU 2015 nominal values; NASA SORCE/TSI', checked: '2026-12' }
  ],
  AU: 149597870.7, C: 299792.458, SUN_R: 695700, SOLAR_CONST: 1361,
  GAL: { R0_kpc: 8.178, speed: 230, ly_per_kpc: 3261.56, tiltToEclipticPole: 30.5, age_gyr: 4.6 },
  planets: [
    { n: 'Mercury', a: 0.38709927, e: 0.20563593, L: 252.25032350, w: 77.45779628, P: 87.969, R: 2439.7, g: 3.70, atm: 'None (a trace exosphere)', Hatm: 0, S: 9082, col: '#9d968b', day: 4222.6,
      sky: { surf: ['#000000', '#000000'], ground: '#7a736a', toa: ['#000000', '#000000'], sunVisible: true, note: 'No atmosphere: the sky stays black at noon and the stars stay out. The Sun is more than twice as wide as from Earth.' } },
    { n: 'Venus', a: 0.72333566, e: 0.00677672, L: 181.97909950, w: 131.60246718, P: 224.701, R: 6051.8, g: 8.87, atm: 'Carbon dioxide, 92 bar at the surface', Hatm: 70, S: 2601, col: '#e6c981', day: 2802,
      sky: { surf: ['#b97d34', '#e2b062'], ground: '#6e5a42', toa: ['#2b1d44', '#f1e2ae'], sunVisible: false, note: 'On the surface thick cloud scatters the light into an orange glow with no Sun disc. At the cloud tops, about 70 km up, the Sun is a sharp disc over a bright cloud deck.' } },
    { n: 'Earth', a: 1.00000261, e: 0.01671123, L: 100.46457166, w: 102.93768193, P: 365.256, R: 6371.0, g: 9.80, atm: 'Nitrogen and oxygen, 1 bar', Hatm: 100, S: 1361, col: '#4b8bd6', day: 24,
      sky: { surf: ['#2d6fd0', '#bcd9f2'], ground: '#4d6b3a', toa: ['#000510', '#2a5fb0'], sunVisible: true, note: 'Blue sky from scattering by air. Above about 100 km the sky turns black.' } },
    { n: 'Mars', a: 1.52371034, e: 0.09339410, L: 355.44, w: 336.05, P: 686.980, R: 3389.5, g: 3.71, atm: 'Carbon dioxide, 0.006 bar', Hatm: 110, S: 586, col: '#c1663f', day: 24.66,
      sky: { surf: ['#b98d62', '#d8b38a'], ground: '#8a4e32', toa: ['#0a0710', '#b98d62'], sunVisible: true, note: 'Dust gives a butterscotch daytime sky, bluish close to the Sun. The Sun is about two-thirds as wide as from Earth.' } },
    { n: 'Jupiter', a: 5.20288700, e: 0.04838624, L: 34.39644051, w: 14.72847983, P: 4332.589, R: 69911, g: 24.79, atm: 'Hydrogen and helium; "surface" taken at the 1 bar level', Hatm: 50, S: 50.5, col: '#d9b38c', day: 9.93,
      sky: { surf: ['#1a1226', '#8c6a4f'], ground: '#b58d62', toa: ['#05030a', '#9a7556'], sunVisible: true, note: 'There is no solid surface. At the 1 bar cloud level the sky above is dark and clear; the Sun is a small bright disc, about a fifth as wide as from Earth.' } },
    { n: 'Saturn', a: 9.53667594, e: 0.05386179, L: 49.95424423, w: 92.59887831, P: 10759.22, R: 58232, g: 10.44, atm: 'Hydrogen and helium; "surface" taken at the 1 bar level', Hatm: 60, S: 14.9, col: '#e3cf9a', day: 10.7,
      sky: { surf: ['#14101e', '#8d7a54'], ground: '#c4b07a', toa: ['#04030a', '#a08c5f'], sunVisible: true, note: 'No solid surface. The Sun is a bright point about a tenth as wide as from Earth, still about 4000 times brighter than the full Moon.' } },
    { n: 'Uranus', a: 19.18916464, e: 0.04725744, L: 313.23810451, w: 170.95427630, P: 30688.5, R: 25362, g: 8.87, atm: 'Hydrogen, helium and methane; "surface" at the 1 bar level', Hatm: 50, S: 3.69, col: '#9fd5dc', day: 17.24,
      sky: { surf: ['#0b1620', '#5c8d98'], ground: '#86bcc4', toa: ['#02060a', '#6aa3ae'], sunVisible: true, note: 'No solid surface; methane gives a blue-green tint. The Sun is a tiny disc, 1/19th as wide as from Earth.' } },
    { n: 'Neptune', a: 30.06992276, e: 0.00859048, L: 304.88, w: 44.96476227, P: 60182, R: 24622, g: 11.15, atm: 'Hydrogen, helium and methane; "surface" at the 1 bar level', Hatm: 50, S: 1.51, col: '#4a6fd8', day: 16.11,
      sky: { surf: ['#050a1c', '#324f9a'], ground: '#4a6fd8', toa: ['#010208', '#3e5cb0'], sunVisible: true, note: 'No solid surface. The Sun is nearly a point of light, 1/30th as wide as from Earth, yet still about 400 times brighter than the full Moon.' } }
  ]
};
