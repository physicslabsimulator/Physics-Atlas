/* Physics Atlas shared script: catalogue, progress, top bar and the practice engine. */
(function () {
  'use strict';

  /* ---------- catalogue ---------- */
  var G = {
    classical: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h24"/><path d="M16 5l-7 17"/><circle cx="8" cy="25" r="3.2"/><path d="M16 5l9 16" opacity=".35"/><path d="M12 28c3 1.5 8 1.5 11 0" opacity=".5"/></svg>',
    electro: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 3L8 18h7l-2 11 11-16h-7z"/></svg>',
    acoustics: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h4l7-6v20l-7-6H5z"/><path d="M20 12a5 5 0 0 1 0 8"/><path d="M23.5 8.5a10 10 0 0 1 0 15"/></svg>',
    optics: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 6l9 17H7z"/><path d="M2 17l9-2"/><path d="M21 17l9-3"/><path d="M21.5 20l8 3" opacity=".6"/></svg>',
    modern: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><ellipse cx="16" cy="16" rx="13" ry="5"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(120 16 16)"/><circle cx="16" cy="16" r="2.2" fill="currentColor"/></svg>',
    astronomy: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4a12 12 0 1 0 8 19A10 10 0 0 1 20 4z"/><path d="M25 5v5M22.5 7.5h5" opacity=".7"/><circle cx="27" cy="16" r="1" fill="currentColor" opacity=".7"/></svg>',
    exp: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4h8"/><path d="M13 4v8L6.5 25a2 2 0 0 0 1.8 3h15.4a2 2 0 0 0 1.8-3L19 12V4"/><path d="M9.5 20h13"/></svg>'
  };

  var CATALOG = [
    { key: 'classical', title: 'Classical Physics', blurb: 'Motion, forces, waves, heat and fluids', glyph: G.classical, groups: [
      { title: null, items: [{ t: 'Waves and oscillations', sims: [{ t: 'SHM as a projection of circular motion', id: 'shm', file: 'shm-ucm.html', problems: 28 }, { t: 'Types of waves', id: 'wtypes', file: 'wave-types.html', problems: 27 }, { t: 'The wave function', id: 'wfunc', file: 'wave-function.html', problems: 28 }, { t: 'Superposition of waves', id: 'wsup', file: 'wave-superposition.html', problems: 31 }, { t: 'Reflection and stationary waves', id: 'stand', file: 'reflection-stationary.html', problems: 37 }, { t: 'Vibrating strings and harmonics', id: 'strmodes', file: 'vibrating-strings.html', problems: 36 }, { t: 'Organ pipes and resonance tube', id: 'pipes', file: 'organ-pipes.html', problems: 37 }, { t: 'The Doppler effect, derived live', id: 'doppler', file: 'doppler-effect.html', problems: 49 }] }, { t: 'Motion in 1D', sims: [{ t: 'Motion in one dimension: constant acceleration, graphs, free fall, a chase, stopping distance and terminal velocity', id: 'mo1', file: 'motion-1d.html', problems: 81 }] }, { t: 'Motion in 2D', sims: [{ t: 'Motion in two dimensions: projectiles, range and angle, air drag, a boat in a river, rain and the walker, circular motion', id: 'mo2', file: 'motion-2d.html', problems: 81 }] }, { t: 'Motion in 3D', sims: [{ t: 'Motion in three dimensions: vectors with dot and cross products, the helix, a projectile in a crosswind, closest approach of two aircraft, a charged particle in B and E fields', id: 'mo3', file: 'motion-3d.html', problems: 70 }] }, { t: 'Laws of motion', sims: [{ t: 'Newton’s laws: friction on a pushed block, the incline, the Atwood machine, a block pulled by a hanging mass, apparent weight in a lift, the banked road, collisions and momentum', id: 'lm1', file: 'laws-of-motion.html', problems: 78 }] }, { t: 'Rotational motion', sims: [{ t: 'Rotation: torque and moment of inertia, parallel and perpendicular axes, rolling down an incline, angular momentum, a massive pulley, the gyroscope and the ladder', id: 'rot1', file: 'rotational-motion.html', problems: 75 }] }, { t: 'Gravitation', sims: [{ t: 'Gravitational force and field of up to five masses', id: 'grav1', file: 'gravitational-force-field.html', problems: 34 }, { t: 'Gravitational potential and potential energy', id: 'grav2', file: 'gravitational-potential-energy.html', problems: 35 }, { t: 'Gravity above and below the surface', id: 'grav3', file: 'gravitational-g-surface.html', problems: 43 }, { t: 'Why g changes with latitude', id: 'grav4', file: 'gravitational-g-latitude.html', problems: 47 }, { t: 'Kepler\'s laws: planets to galaxies', id: 'grav5', file: 'kepler-laws.html', problems: 49 }] }, { t: 'Fluid mechanics', sims: [{ t: 'Fluids: pressure and depth, the hydraulic lift, buoyancy, the continuity equation and Bernoulli, Torricelli’s jet, Stokes’ law, Poiseuille flow and the Reynolds number, surface tension and capillary rise', id: 'fm1', file: 'fluid-mechanics.html', problems: 79 }] }, { t: 'Thermodynamics and KTG', sims: [{ t: 'Heat and gases: the gas laws, the Maxwell speed distribution, pressure and kinetic energy of molecules, degrees of freedom and specific heats, thermodynamic processes, heat engines, conduction in series and thermal radiation', id: 'th1', file: 'thermodynamics-ktg.html', problems: 96 }] }, { t: 'Heat transfer: thermal radiation', sims: [{ t: 'Black body radiation', id: 'bbr1', file: 'black-body-radiation.html', problems: 33 }] }] }
    ] },
    { key: 'electro', title: 'Electrodynamics', blurb: 'Charges, currents, fields and circuits', glyph: G.electro, groups: [
      { title: null, items: [
        'Electrostatics', { t: 'Current electricity', sims: [{ t: 'Current: drift of electrons, resistivity and Ohm’s law, temperature dependence and non-ohmic parts, EMF and internal resistance, groups of cells, power transfer, Joule heating and fuses, electrolysis', id: 'ce1', file: 'current-electricity.html', problems: 94 }, { t: 'Drift velocity: the Hall-effect bench, then inside the metal', id: 'dv1', file: 'drift-velocity-bench.html', problems: 0 }] }, { t: 'Magnetostatics', sims: [{ t: 'Magnetostatics: force on moving charges and the cyclotron radius, the velocity selector and mass spectrometer, Biot–Savart fields of wires, loops and solenoids, Ampère’s law, force and torque on currents, forces between parallel wires, magnetic dipoles, the Hall effect', id: 'ms1', file: 'magnetostatics.html', problems: 111 }] },
        { t: 'Magnetodynamics', sims: [
          { t: 'LCR series resonance', id: 'lcr', file: 'lcr-series-resonance.html', problems: 12 }
        ] }
      ] },
      { title: 'Electronic components: passive', items: [
        { t: 'Resistors', sims: [{ t: 'Resistors and the colour code', id: 'res1', file: 'resistors-colour-code.html', problems: 61 }] },
        { t: 'Capacitors', sims: [{ t: 'Capacitors', id: 'cap1', file: 'capacitors.html', problems: 62 }] }, { t: 'Inductors, transformers and relays', sims: [{ t: 'Inductors, transformers and relays', id: 'ind1', file: 'inductors-transformers.html', problems: 79 }] }, { t: 'Switches, fuses and connecting wires', sims: [{ t: 'Switches, fuses and wires: switch circuits, contact bounce, contact resistance, arcs, fuses, breakers and cables', id: 'sw1', file: 'switches-fuses-wires.html', problems: 148 }] }, { t: 'Lamps and heating elements', sims: [{ t: 'Lamps and heating elements: filament, halogen, LED and fluorescent lamps, heating wires and kettles', id: 'lp1', file: 'lamps-heaters.html', problems: 129 }] }, { t: 'Power supplies and potentiometers', sims: [{ t: 'Power supplies and potentiometers: cells and packs, rectifiers, regulators, bench supply, potentiometer and LM317', id: 'ps1', file: 'power-supplies.html', problems: 136 }] }
      ] },
      { title: 'Electronic components: active and devices', items: [
        { t: 'Diodes, LEDs and solar cells', sims: [{ t: 'Diodes, LEDs and solar cells', id: 'dio1', file: 'diodes-leds-solar.html', problems: 109 }] }, { t: 'Transistors (BJT and FET)', sims: [{ t: 'Transistors: bipolar, MOSFET and JFET', id: 'tr1', file: 'transistors.html', problems: 125 }] }, { t: 'Logic gates', sims: [{ t: 'Logic gates, ICs and seven-segment displays', id: 'lg1', file: 'logic.html', problems: 149 }] }, { t: 'Operational amplifiers', sims: [{ t: 'Operational amplifiers: golden rules, bandwidth, slew rate, DC errors, filters', id: 'oa1', file: 'operational-amplifiers.html', problems: 184 }] }, { t: 'Rectifiers, amplifiers, oscillators and matching', sims: [{ t: 'Rectifiers and power supplies', id: 'rc1', file: 'rectifiers.html', problems: 123 }, { t: 'Amplifiers: gain, classes, feedback, loudspeaker', id: 'am1', file: 'amplifiers.html', problems: 131 }, { t: 'Oscillators: tanks, crystals, RC, 555 and relaxation', id: 'os1', file: 'oscillators.html', problems: 134 }, { t: 'Impedance matching: transformers, L-networks, coax, standing waves', id: 'im1', file: 'impedance-matching.html', problems: 152 }] },
        { t: 'Sensors', sims: [{ t: 'Sensors: thermistors, Pt100, LDR, thermocouple, strain gauge, Hall and silicon thermometers', id: 'se1', file: 'sensors.html', problems: 152 }] }, { t: 'Meters', sims: [{ t: 'Meters: galvanometer, ammeter, voltmeter, ohmmeter, multimeters and clamp meter', id: 'me1', file: 'meters.html', problems: 157 }] }, { t: 'Motors and generators', sims: [{ t: 'Motors and generators: turning loop, d.c. motor, starting, motor kinds, PWM, dynamo, stepper and induction motor', id: 'mg1', file: 'motors-generators.html', problems: 173 }] }, { t: 'Speaker, buzzer and crystal', sims: [{ t: 'Speaker, buzzer and crystal: the voice-coil driver, its impedance and box, crossovers, the piezo buzzer, the quartz crystal and the clock', id: 'sb1', file: 'speaker-buzzer-crystal.html', problems: 89 }] }, { t: 'Breadboard, Arduino and ICs', sims: [{ t: 'Breadboard, Arduino and ICs: wiring a circuit, the ADC, PWM and pins, sketches in time, the 555 timer and the LM358', id: 'bb1', file: 'breadboard-arduino.html', problems: 144 }] }
      ] },
      { title: 'Circuits', items: [{ t: 'Circuit sandbox', sims: [{ t: 'Circuit sandbox: build circuits from sources, resistors, capacitors, inductors, switches, lamps, diodes and meters; DC and AC steady state, and the response in time', id: 'cs1', file: 'circuit-sandbox.html', problems: 106 }] }, { t: 'Laws and theorems', sims: [{ t: 'Laws and theorems: Kirchhoff, superposition, Thevenin, Norton, source transformation and maximum power', id: 'la1', file: 'laws-and-theorems.html', problems: 100 }] }] }
    ] },
    { key: 'acoustics', title: 'Acoustics', blurb: 'Sound and its behaviour', glyph: G.acoustics, groups: [
      { title: null, note: 'Subtopics for Acoustics are yet to be added.', items: [] }
    ] },
    { key: 'optics', title: 'Optics', blurb: 'Light as rays and as waves', glyph: G.optics, groups: [
      { title: null, items: [{ t: 'Ray optics', sims: [{ t: 'Ray optics: plane and spherical mirrors, refraction, prisms, thin lenses, telescopes and microscopes', id: 'ro1', file: 'ray-optics.html', problems: 100 }] }, { t: 'Wave optics', sims: [{ t: 'Young’s double slit', id: 'young', file: 'young-double-slit.html', problems: 38 }, { t: 'Single-slit diffraction', id: 'slit', file: 'single-slit-diffraction.html', problems: 35 }] }] }
    ] },
    { key: 'modern', title: 'Modern Physics', blurb: 'Atoms, nuclei and the quantum world', glyph: G.modern, groups: [
      { title: 'Atoms', items: [{ t: 'Semi-classical model (Bohr)', sims: [{ t: 'Hydrogen-like spectra in a discharge tube', id: 'bohr', file: 'bohr-spectra.html', problems: 14 }] }, { t: 'Wilson–Sommerfeld model', sims: [{ t: 'Elliptical orbits and fine structure', id: 'ws', file: 'wilson-sommerfeld.html', problems: 22 }] }, { t: 'Schrödinger model', sims: [{ t: 'Orbitals from the wave equation', id: 'schro', file: 'schrodinger.html', problems: 29 }] }] },
      { title: 'Nuclei', items: [{ t: 'Isotopes, isotones and isobars', sims: [{ t: 'The chart of nuclides, isotopes in a sample, nuclear size and density, and the most stable isobar', id: 'nuc1', file: 'isotopes-isotones-isobars.html', problems: 54 }] }, { t: 'Radioactive decay law', sims: [{ t: 'Halving, activity, half-life and mean life, carbon dating and waiting times', id: 'rad1', file: 'radioactive-decay-law.html', problems: 55 }] }, { t: 'Generational decay', sims: [{ t: 'Parent and daughter amounts, activities, transient and secular equilibrium, and a chain of three members', id: 'gen1', file: 'generational-decay.html', problems: 55 }] }, { t: 'Radioactive decay by random number generator', sims: [{ t: 'One run nucleus by nucleus, scatter against sample size, finding a half-life from noisy data, and single lifetimes', id: 'rnd1', file: 'decay-random-numbers.html', problems: 55 }] }] },
      { title: 'Dual nature of radiation and matter', items: [{ t: 'Photoelectric effect', sims: [{ t: 'Photon energy and the work function, current against voltage, Einstein’s graph, and photons per second', id: 'pe1', file: 'photoelectric-effect.html', problems: 55 }] }, { t: 'Compton effect', sims: [{ t: 'A photon scattering from an electron, the wavelength shift, the two lines of Compton’s experiment, and why light shows no effect', id: 'cmp1', file: 'compton-effect.html', problems: 55 }] }, { t: 'Superposition principle', sims: [{ t: 'Adding waves: beats, a wave packet and the uncertainty principle, two routes and which-path detectors, and a mixture of two energy states in a box', id: 'sup1', file: 'superposition-principle.html', problems: 55 }] }, { t: 'de Broglie’s experiment and the wave picture of a particle', sims: [{ t: 'Matter waves through slits: electrons to nanoparticles', id: 'matter', file: 'matter-wave-interference.html', problems: 37 }] }, { t: 'Particle in a box', sims: [{ t: 'Particle in a box: standing waves and energy levels, where the particle is found, photons from level jumps, and when quantisation matters', id: 'box1', file: 'particle-in-a-box.html', problems: 55 }] }] }
    ] },
    { key: 'astronomy', title: 'Astronomy', blurb: 'The Sun, Earth and Moon, the sky and the solar system', glyph: G.astronomy, groups: [
      { title: 'Sun, Earth and Moon', items: [{ t: 'Phases of the Moon and eclipses', sims: [{ t: 'Phases of the Moon and eclipses', id: 'mp1', file: 'moon-phases-eclipses.html', problems: 110 }] }, { t: 'Seasons and the Earth’s axis', sims: [{ t: 'Seasons and the Earth’s axis', id: 'sn1', file: 'seasons-earths-axis.html', problems: 101 }] }] },
      { title: 'The sky', items: [{ t: 'Nakshatra and constellation viewer', sims: [{ t: 'Nakshatras and constellations: the sky, the zodiac, the Moon and precession', id: 'nk1', file: 'nakshatra-constellations.html', problems: 59 }] }] },
      { title: 'The solar system', items: [{ t: 'Solar system viewer', sims: [{ t: 'Solar system viewer: orbits, the numbers, a scale model, light time, retrograde loops and Kepler’s third law', id: 'ss1', file: 'solar-system.html', problems: 54 }] }, { t: 'Solar system up close', sims: [{ t: 'Solar system up close: the Sun in the galaxy, the real orbits, and one planet at a time', id: 'ss2', file: 'solar-system-up-close.html', problems: 0 }] }, { t: 'Magnetosphere viewer', sims: [{ t: 'Magnetosphere viewer: the dipole field, the magnetopause, trapped particles, the belts and the aurora', id: 'mgs1', file: 'magnetosphere.html', problems: 54 }] }, { t: 'Motion of the Earth’s magnetic axis', sims: [{ t: 'Motion of the Earth’s magnetic axis: the dipole pole, its tilt and strength from 1900 to 2030', id: 'mx1', file: 'motion-magnetic-axis.html', problems: 48 }] }] }
    ] },
    { key: 'exp', title: 'Experiments', blurb: 'The practical syllabus, done on screen', glyph: G.exp, groups: [
      { title: 'Measuring instruments', items: [
        { t: 'Vernier calipers', id: 'vernier', file: 'vernier-calipers.html', problems: 9 },
        { t: 'Screw gauge', id: 'sg1', file: 'screw-gauge.html', problems: 55 }, { t: 'Spherometer', id: 'sph1', file: 'spherometer.html', problems: 55 }, { t: 'Multimeter', id: 'mm1', file: 'multimeter.html', problems: 55 }, { t: 'LCR meter', id: 'lcr1', file: 'lcr-meter.html', problems: 55 }
      ] },
      { title: 'Mechanics and heat', items: [{ t: 'Law of parallelogram of vector addition', id: 'par1', file: 'parallelogram-of-vectors.html', problems: 55 }, { t: 'Spring–mass system', id: 'spr1', file: 'spring-mass-system.html', problems: 55 }, { t: 'Simple pendulum', id: 'pen1', file: 'simple-pendulum.html', problems: 55 }, { t: 'Boyle’s law', id: 'boy1', file: 'boyles-law.html', problems: 55 }, { t: 'Newton’s law of cooling', id: 'cool1', file: 'newtons-law-of-cooling.html', problems: 55 }, { t: 'Principle of calorimetry', id: 'cal1', file: 'calorimetry.html', problems: 55 }] },
      { title: 'Sound', items: [{ t: 'Resonance in an air column', id: 'air1', file: 'resonance-air-column.html', problems: 55 }, { t: 'Resonance in a stretched string (sonometer)', id: 'son1', file: 'sonometer.html', problems: 55 }] },
      { title: 'Lenses', items: [{ t: 'Convex lens: u–v method', id: 'uv1', file: 'convex-lens-uv-method.html', problems: 55 }, { t: 'Convex lens: displacement method', id: 'ds1', file: 'convex-lens-displacement-method.html', problems: 55 }, { t: 'Convex lens: using an auxiliary convex lens', id: 'ax1', file: 'convex-lens-auxiliary-lens.html', problems: 55 }, { t: 'Concave lens: using an auxiliary convex lens', id: 'cx1', file: 'concave-lens-auxiliary-lens.html', problems: 55 }] },
      { title: 'Electricity', items: [{ t: 'Internal resistance of a cell', id: 'ir1', file: 'internal-resistance-of-a-cell.html', problems: 55 }, { t: 'Ratio of EMFs using a potentiometer', id: 'em1', file: 'ratio-of-emfs-potentiometer.html', problems: 55 }, { t: 'Wheatstone bridge', id: 'wb1', file: 'wheatstone-bridge.html', problems: 55 }, { t: 'Slide-wire (metre) bridge', id: 'mb1', file: 'metre-bridge.html', problems: 55 }, { t: 'Resistors in series and parallel', id: 'rs1', file: 'resistors-series-parallel.html', problems: 55 }, { t: 'Capacitors in series and parallel', id: 'cp1', file: 'capacitors-series-parallel.html', problems: 55 }, { t: 'Inductors in series and parallel', id: 'in1', file: 'inductors-series-parallel.html', problems: 55 }] }
    ] }
  ];
  CATALOG.forEach(function (d) {
    d.groups.forEach(function (g) {
      g.items = g.items.map(function (it) { return typeof it === 'string' ? { t: it } : it; });
    });
  });

  function find(id) {
    var out = null;
    CATALOG.forEach(function (d) {
      d.groups.forEach(function (g) {
        g.items.forEach(function (it) {
          if (it.id === id) out = { disc: d, group: g.title, parent: null, item: it };
          (it.sims || []).forEach(function (sm) {
            if (sm.id === id) out = { disc: d, group: g.title, parent: it.t, item: sm };
          });
        });
      });
    });
    return out;
  }

  /* ---------- helpers ---------- */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- progress (per viewer, in this browser) ---------- */
  var KEY = 'atlas.progress.v1';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* storage unavailable */ } }
  var memory = {};
  function solvedList(mod) { var p = load(); return (p[mod] || memory[mod] || []).slice(); }
  function isSolved(mod, id) { return solvedList(mod).indexOf(id) >= 0; }
  function mark(mod, id) {
    var list = solvedList(mod);
    if (list.indexOf(id) < 0) list.push(id);
    memory[mod] = list;
    var p = load(); p[mod] = list; save(p);
    syncUp();
  }
  function resetModule(mod) {
    delete memory[mod];
    var p = load(); delete p[mod]; save(p);
    syncUp();
  }

  /* ---------- top bar for module pages ---------- */
  var MARK = '<svg viewBox="0 0 32 32" fill="none" stroke-width="2.4" stroke-linecap="round"><path d="M2 16c3-9 6-9 9 0s6 9 9 0 5-7 10-5" stroke="var(--d-electro)"/><path d="M2 20c3-6 6-6 9 0s6 6 9 0 5-5 10-3" stroke="var(--d-modern)" opacity=".8"/></svg>';
  function top(id, sections) {
    var f = find(id);
    if (!f) return;
    document.body.style.setProperty('--disc', 'var(--d-' + f.disc.key + ')');
    var crumb = '<b><a class="at-cat" href="./#' + f.disc.key + '" title="All ' + f.disc.title + ' topics">' + f.disc.title + '</a></b>' + (f.parent ? ' › ' + f.parent : f.group ? ' › ' + f.group : '');
    var h = el('header', 'at-top');
    h.innerHTML = '<div class="at-top-in"><a class="at-home" href="./">' + MARK + '<span>Physics Atlas</span></a>' +
      '<span class="at-crumbs">' + crumb + '</span><nav class="at-nav" aria-label="Sections"></nav></div>';
    var nav = h.querySelector('.at-nav'), links = [];
    sections.forEach(function (s) {
      var a = el('a', '', s[1]); a.href = '#' + s[0];
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var t = document.getElementById(s[0]);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      nav.appendChild(a); links.push([s[0], a]);
    });
    document.body.insertBefore(h, document.body.firstChild);
    function onScroll() {
      var cur = links[0][0], y = window.scrollY + 120;
      links.forEach(function (l) { var t = document.getElementById(l[0]); if (t && t.offsetTop <= y) cur = l[0]; });
      links.forEach(function (l) { l[1].classList.toggle('on', l[0] === cur); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- practice engine ---------- */
  function quiz(host, opts) {
    var mod = opts.module, defs = opts.problems;
    host.innerHTML = '';
    var head = el('div', 'qz-head');
    head.innerHTML = '<span class="qz-count" id="qz-count"></span><div class="qz-bar"><div class="qz-fill" id="qz-fill"></div></div>';
    var rs = el('button', 'qz-link', 'Reset progress'); rs.type = 'button';
    head.appendChild(rs);
    host.appendChild(head);
    var lists = {};
    function refresh() {
      var n = defs.filter(function (d) { return isSolved(mod, d.id); }).length;
      head.querySelector('#qz-count').textContent = n + ' of ' + defs.length + ' solved';
      head.querySelector('#qz-fill').style.width = (100 * n / defs.length) + '%';
    }
    ['Theory', 'Practical'].forEach(function (g) {
      if (!defs.some(function (d) { return (d.group || 'Theory') === g; })) return;
      var h = el('h3', 'eyebrow qz-sec', g === 'Theory' ? 'Theory problems' : 'Practical problems, using the simulation');
      var l = el('div', 'qz-list');
      host.appendChild(h); host.appendChild(l); lists[g] = l;
    });
    defs.forEach(function (d) {
      var card = el('article', 'qz-card');
      lists[d.group || 'Theory'].appendChild(card);
      build(card, d, mod, refresh);
    });
    rs.addEventListener('click', function () {
      resetModule(mod);
      quiz(host, opts);
    });
    refresh();
  }

  /* Stepwise help, in the manner of Khan Academy: a nudge, then more of the working, and the full solution last.
     The stages are made from each problem's own hint and explanation, so every module gets them without changes:
     a nudge; for a choice question, wrong options struck out one at a time; for a calculation, the working shown
     with the result still hidden; then the full solution. */
  var NUDGE = {
    mcq: 'Say the rule in your own words first. Which option breaks it?',
    num: 'List what is given and what is asked. Which formula on the Formula sheet links them?',
    task: 'Decide which control changes the quantity asked for, move it a little and watch the reading.',
    order: 'Which step has to come first, before anything else can happen?'
  };
  function eqCuts(html) {
    /* positions just after each ' = ' or ' ≈ ' outside tags and brackets, with the sentence each one is in */
    var cuts = [], inTag = false, depth = 0, sn = 0;
    for (var i = 0; i < html.length; i++) {
      var ch = html.charAt(i);
      if (ch === '<') inTag = true; else if (ch === '>') inTag = false;
      else if (inTag) continue;
      else if (ch === '(') depth++; else if (ch === ')') depth = Math.max(0, depth - 1);
      else if ((ch === '.' || ch === '?' || ch === '!') && /\s/.test(html.charAt(i + 1)) && /[A-Z<]/.test(html.charAt(i + 2))) sn++;
      else if (!depth && (ch === '=' || ch === '≈') && html.charAt(i - 1) === ' ' && html.charAt(i + 1) === ' ') { cuts.push(i + 2); cuts[cuts.length - 1] = { at: i + 2, s: sn }; }
    }
    return cuts;
  }
  function closeHtml(s) { var d = document.createElement('div'); d.innerHTML = s; return d.innerHTML; }
  function partials(html) {
    /* the working with the result hidden: up to two stages from one chain of equals signs */
    var cuts = eqCuts(html), out = [], plain = function (s) { return s.replace(/<[^>]*>/g, '').trim(); };
    if (!cuts.length) return out;
    var first = cuts.length > 1 && cuts[1].s === cuts[0].s ? 1 : 0;
    if (!/[0-9]/.test(plain(html.slice(first ? cuts[first - 1].at : 0, cuts[first].at))) && cuts.length > first + 1 && cuts[first + 1].s === cuts[first].s) first++;
    var last = first;
    for (var j = first + 1; j < cuts.length; j++) if (cuts[j].s === cuts[first].s) last = j;
    [first, last].forEach(function (j, k) {
      if (k && j === first) return;
      if (plain(html.slice(cuts[j].at)).length > 1) out.push(closeHtml(html.slice(0, cuts[j].at) + '<span class="qz-gap">?</span>'));
    });
    return out;
  }
  function sentences(s) { return String(s).split(/(?<=[.?!])\s+(?=[A-Z0-9(−<$])/).filter(function (x) { return x.trim(); }); }
  function ladder(inst, done) {
    var node = el('div', 'qz-lad'), steps = el('div', 'qz-steps'), bar = el('div', 'qz-dots'), btn = el('button', 'btn qz-hbtn', ''), shown = 0, stages = null;
    btn.type = 'button'; steps.setAttribute('aria-live', 'polite');
    node.appendChild(bar); node.appendChild(steps); node.appendChild(btn);
    function build() {
      var kind = inst.kind, ex = typeof inst.explain === 'function' ? inst.explain() : (inst.explain || ''), hint = inst.hint || '', out = [];
      var sol = ex || (kind === 'task' ? hint : '');
      /* 1. the nudge: the problem's hint, unless the hint is itself the whole solution */
      var hintIsSol = !ex && hint && sol === hint;
      var nudge = hintIsSol ? (eqCuts(hint).length ? (sentences(hint)[0] !== hint && !eqCuts(sentences(hint)[0]).length ? sentences(hint)[0] : NUDGE[kind] || NUDGE.num) : NUDGE[kind] || NUDGE.num) : (hint || NUDGE[kind] || '');
      if (nudge) out.push({ lab: 'A nudge', icon: '💡', html: nudge });
      /* 2. the middle stages */
      if (kind === 'mcq' && inst.options && inst.options.length > 2) {
        var wrongs = shuffle(inst.options.map(function (o, i) { return i; }).filter(function (i) { return i !== inst.answer; }));
        var nStrike = inst.options.length >= 4 ? 2 : 1;
        for (var w = 0; w < nStrike; w++) out.push({ lab: w ? 'Rule out another' : 'Rule one out', icon: '✂️', strike: wrongs[w],
          html: 'It is not <i>' + inst.options[wrongs[w]] + '</i>. ' + (w ? 'Two left: which one fits the rule?' : 'That one is struck out above.') });
      } else if (kind === 'order' && inst.steps && inst.steps.length > 2) {
        var st = inst.steps, n2 = st.length;
        out.push({ lab: 'The first step', icon: '🧭', html: '1. ' + st[0] });
        if (n2 > 3) out.push({ lab: 'The last step', icon: '🔧', html: n2 + '. ' + st[n2 - 1] + ' <span class="qz-lab">Now fill in the middle.</span>' });
        out.push({ lab: 'Full solution', icon: '🏁', full: 1, html: '<ol class="qz-ans">' + st.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' + (ex ? '<div>' + ex + '</div>' : '') });
        return out;
      } else if (sol) {
        var parts = partials(sol);
        if (!parts.length) {
          var sent = sentences(sol);
          if (sent.length >= 2) {
            var k = Math.min(2, sent.length - 1), per = (sent.length - 1) / k, a0 = 0;
            for (var c = 1; c <= k; c++) { var b1 = Math.round(per * c); if (b1 > a0) parts.push(sent.slice(0, b1).join(' ')); a0 = b1; }
          }
        }
        parts.forEach(function (p, i) { out.push({ lab: i ? 'Almost there' : 'Set it up', icon: i ? '🔧' : '🧭', html: p + (i ? '' : ' <span class="qz-lab">Can you finish it?</span>') }); });
      }
      /* 3. the full solution */
      if (sol && !(hintIsSol && out.length === 1 && nudge === sol)) out.push(kind === 'task' && !eqCuts(sol).length ? { lab: 'The key idea', icon: '🔑', html: sol, full: 1, key: 1 } : { lab: 'Full solution', icon: '🏁', html: sol, full: 1 });
      else if (out.length) { out[out.length - 1].full = 1; }
      return out;
    }
    function strike(i) {
      var card = node.parentNode; if (!card) return;
      Array.prototype.forEach.call(card.querySelectorAll('.qz-opt'), function (b) {
        if (b.dataset.i === String(i) && !b.classList.contains('right')) { b.classList.add('struck'); b.disabled = true; }
      });
    }
    function paint() {
      bar.innerHTML = '';
      stages.forEach(function (s, i) { var d = el('span', 'qz-dot' + (i < shown ? ' on' : '')); bar.appendChild(d); });
      bar.appendChild(el('span', 'qz-dotlab', shown ? shown + ' of ' + stages.length + ' hints used' : stages.length + ' hints, one at a time'));
      if (shown >= stages.length) { btn.hidden = true; return; }
      btn.hidden = false;
      btn.textContent = stages[shown].key ? 'Show the key idea' : stages[shown].full ? 'Show the full solution' : (shown === 0 ? 'Need a hint?' : 'Next hint');
    }
    function add(quiet) {
      if (!stages) stages = build();
      if (shown >= stages.length) return;
      var s = stages[shown++], d = el('div', 'qz-step' + (s.full ? ' full' : ''));
      d.innerHTML = '<span class="qz-steplab">' + (s.icon ? s.icon + ' ' : '') + s.lab + '</span><div>' + s.html + '</div>';
      if (s.strike != null && !quiet) strike(s.strike);
      steps.appendChild(d); btn.classList.remove('pulse'); paint();
    }
    btn.addEventListener('click', function () { add(false); });
    stages = build();
    node.hidden = !stages.length;
    if (done) { while (shown < stages.length) add(true); } else paint();
    return {
      node: node,
      nudge: function () { btn.classList.add('pulse'); },
      revealAll: function () { while (shown < stages.length) add(true); }
    };
  }

  function build(card, def, mod, refresh) {
    var inst, tries, locked;
    function fresh() { inst = def.make ? def.make() : def; tries = 0; locked = false; draw(); }
    function draw() {
      card.innerHTML = '';
      var done = isSolved(mod, def.id);
      card.className = 'qz-card' + (done ? ' solved' : '');
      var top = el('div', 'qz-top');
      top.appendChild(el('span', 'qz-badge ' + (def.group === 'Practical' ? 'prac' : 'theo'), def.group === 'Practical' ? 'Practical' : 'Theory'));
      var doneTag = el('span', 'qz-done', done ? '✓ Solved' : '');
      top.appendChild(doneTag);
      if (def.make && def.random) {
        var nn = el('button', 'qz-link', 'New numbers'); nn.type = 'button';
        nn.addEventListener('click', fresh);
        top.appendChild(nn);
      }
      card.appendChild(top);
      card.appendChild(el('div', 'qz-q', inst.q));
      var area = el('div', 'qz-area');
      var fb = el('div', 'qz-fb'); fb.setAttribute('role', 'status'); fb.setAttribute('aria-live', 'polite');
      card.appendChild(area); card.appendChild(fb);

      function say(kind, msg) { fb.className = 'qz-fb ' + kind; fb.innerHTML = msg; }
      function win(extra) {
        locked = true; mark(mod, def.id); refresh();
        card.classList.add('solved'); doneTag.textContent = '✓ Solved';
        say('ok', 'Correct.' + (extra ? ' ' + extra : ''));
        lad.revealAll();
      }
      function wrong(extra) {
        tries++;
        say('bad', (extra || 'Not quite. Check your working and units, then try again.') + (tries >= 2 ? ' <span class="qz-lab">Stuck? Open a hint below.</span>' : ''));
        if (tries >= 2) lad.nudge();
      }

      var lad = ladder(inst, done);

      if (inst.kind === 'mcq') {
        var wrap = el('div', 'qz-opts');
        shuffle(inst.options.map(function (o, i) { return i; })).forEach(function (i) {
          var b = el('button', 'qz-opt', inst.options[i]); b.type = 'button'; b.dataset.i = i;
          b.addEventListener('click', function () {
            if (locked) return;
            if (i === inst.answer) {
              b.classList.add('right');
              $$$('.qz-opt', wrap).forEach(function (x) { x.disabled = true; });
              win();
            } else { b.classList.add('wrong'); b.disabled = true; wrong('Not quite.'); }
          });
          wrap.appendChild(b);
        });
        area.appendChild(wrap);
      } else if (inst.kind === 'num') {
        if (inst.setup) {
          var su = el('button', 'btn', inst.setupLabel || 'Load the circuit'); su.type = 'button';
          su.addEventListener('click', function () { inst.setup(); say('info', 'Setup loaded. Work in the simulator above, then enter your answer.'); });
          area.appendChild(su);
        }
        var row = el('div', 'qz-row');
        var inp = el('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off';
        inp.setAttribute('aria-label', 'Your answer');
        var go = el('button', 'btn primary', 'Check'); go.type = 'button';
        row.appendChild(inp); row.appendChild(el('span', 'qz-unit', inst.unit || '')); row.appendChild(go);
        area.appendChild(row);
        var check = function () {
          if (locked) return;
          var v = parseFloat(String(inp.value).replace(',', '.').replace(/\u2212/g, '-'));
          if (!isFinite(v)) { say('bad', 'Type a number first.'); return; }
          var ans = typeof inst.answer === 'function' ? inst.answer() : inst.answer;
          var tol = Math.max(inst.abs || 0, Math.abs(ans) * (inst.rel == null ? 0.02 : inst.rel));
          if (Math.abs(v - ans) <= tol) win(); else wrong();
        };
        go.addEventListener('click', check);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
      } else if (inst.kind === 'task') {
        var r2 = el('div', 'qz-row');
        if (inst.setup) {
          var su2 = el('button', 'btn', inst.setupLabel || 'Load starting circuit'); su2.type = 'button';
          su2.addEventListener('click', function () { inst.setup(); say('info', 'Loaded. Adjust the simulation above, then press Check.'); });
          r2.appendChild(su2);
        }
        var ck = el('button', 'btn primary', 'Check my simulation'); ck.type = 'button';
        ck.addEventListener('click', function () {
          if (locked) return;
          var r = inst.check();
          if (r.ok) win(r.msg); else wrong(r.msg);
        });
        r2.appendChild(ck);
        var jump = el('a', 'qz-link', 'Go to the simulation'); jump.href = '#simulate';
        jump.addEventListener('click', function (e) { e.preventDefault(); var t = document.getElementById('simulate'); if (t) t.scrollIntoView({ behavior: 'smooth' }); });
        r2.appendChild(jump);
        area.appendChild(r2);
      } else if (inst.kind === 'order') {
        var pool = el('div', 'qz-pool'), seq = el('ol', 'qz-seq'), picked = [];
        var items = shuffle(inst.steps.map(function (t, i) { return { t: t, i: i }; }));
        var paint = function () {
          pool.innerHTML = ''; seq.innerHTML = '';
          items.forEach(function (it) {
            if (picked.indexOf(it.i) >= 0) return;
            var c = el('button', 'qz-chip', it.t); c.type = 'button';
            c.addEventListener('click', function () { if (locked) return; picked.push(it.i); fb.textContent = ''; paint(); });
            pool.appendChild(c);
          });
          picked.forEach(function (i, pos) {
            var li = el('li'), c = el('button', 'qz-chip', inst.steps[i]); c.type = 'button';
            c.title = 'Click to remove';
            c.addEventListener('click', function () { if (locked) return; picked.splice(pos, 1); fb.textContent = ''; paint(); });
            li.appendChild(c); seq.appendChild(li);
          });
          if (!picked.length) seq.appendChild(el('li', 'qz-empty', 'Click the steps in the order you would do them. Click a placed step to take it back.'));
        };
        var lab1 = el('div', 'qz-lab', 'Steps'), lab2 = el('div', 'qz-lab', 'Your order');
        var ck2 = el('button', 'btn primary', 'Check order'); ck2.type = 'button';
        ck2.addEventListener('click', function () {
          if (locked) return;
          if (picked.length < inst.steps.length) { say('bad', 'Place all ' + inst.steps.length + ' steps first.'); return; }
          var good = 0;
          $$$('.qz-seq .qz-chip', seq).forEach(function (c, p) { var ok = picked[p] === p; if (ok) good++; c.classList.add(ok ? 'ok' : 'no'); });
          if (good === inst.steps.length) win(); else wrong(good + ' of ' + inst.steps.length + ' steps are in the right place.');
        });
        var rs2 = el('button', 'btn', 'Start again'); rs2.type = 'button';
        rs2.addEventListener('click', function () { if (locked) return; picked = []; fb.textContent = ''; paint(); });
        var br = el('div', 'qz-row'); br.appendChild(ck2); br.appendChild(rs2);
        area.appendChild(lab1); area.appendChild(pool); area.appendChild(lab2); area.appendChild(seq); area.appendChild(br);
        paint();
      }
      card.appendChild(lad.node);
    }
    fresh();
  }
  function $$$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- site settings, brand mark, visitor counter ---------- */
  var CONFIG = {
    site: 'physicslabsimulator.github.io/Physics-Atlas',            /* the public address, e.g. 'username.github.io/physics-atlas'; shown in the corner mark once set */
    account: { url: 'https://vxzhtkpubcxbjujhukry.supabase.co', key: 'sb_publishable_UTFCsPEcmBa0NjsFZMjxsw_FVZObQGg' },   /* progress-key accounts (username + passphrase, no email); the key is the public publishable key, safe to publish */
    counter: { src: 'https://gc.zgo.at/count.js', attrs: { 'data-goatcounter': 'https://physicsatlas.goatcounter.com/count' } }        /* a visitor-counter script, e.g. { src: 'https://.../count.js', attrs: { 'data-site': '...' } }; none for now */
  };
  function brandMark() {
    if (document.querySelector('.at-brandmark')) return;
    var b = el('div', 'at-brandmark', 'Physics Atlas' + (CONFIG.site ? ' · ' + CONFIG.site : ''));
    b.setAttribute('aria-hidden', 'true'); document.body.appendChild(b);
  }
  function loadCounter() {
    if (!CONFIG.counter || !CONFIG.counter.src) return;
    var s = document.createElement('script'); s.async = true; s.src = CONFIG.counter.src;
    var a = CONFIG.counter.attrs || {}; Object.keys(a).forEach(function (k) { s.setAttribute(k, a[k]); });
    document.head.appendChild(s);
  }

  /* ---------- accounts: a username and passphrase, no email, no personal data ---------- */
  var SES_KEY = 'atlas.session.v1', ACC_DOMAIN = '@atlas-users.org', syncTimer = null, syncState = '';
  var W = 'able acorn agile amber anchor apple arrow aspen atlas aurora badge baker basil beach bear berry birch bison blaze bloom bolt brave bridge brook cabin camel candle canyon cedar chalk charm cherry cliff cloud clover cobalt comet coral cosmic crane crisp crystal daisy dawn delta denim desert dragon drift eagle ember falcon fern field flame flint forest fox frost galaxy garden gentle glacier glow golden grove harbor hazel heron honey hornet indigo iris island ivory jade jaguar jazz jolly jungle kettle kite lagoon lantern lemon lilac lily lotus lunar maple marble meadow mellow mint misty moon moss nebula noble north oasis ocean olive onyx orbit orchid otter panda pearl pebble pepper pine planet plum polar pond prism pulse quartz quiet rabbit rain raven reef ridge river robin rocket rose ruby saffron sage sand silver sky solar sparrow spring star stone storm summit sunny swift tiger timber topaz tulip valley velvet violet walnut wave willow winter wolf yellow zebra zenith zephyr'.split(' ');
  var ADJ = 'swift brave calm bright clever cosmic gentle happy jolly keen lucky merry noble quick quiet rapid steady sunny vivid witty'.split(' ');
  var NOUN = 'photon proton neutron electron quark muon pion boson lepton planet comet orbit galaxy nebula pulsar quasar meteor magnet prism lens'.split(' ');
  function rnd(n) { var a = new Uint32Array(1); (window.crypto || window.msCrypto).getRandomValues(a); return a[0] % n; }
  function genName() { return ADJ[rnd(ADJ.length)] + '-' + NOUN[rnd(NOUN.length)] + '-' + (1000 + rnd(9000)); }
  function genPass() { var p = []; for (var i = 0; i < 5; i++) p.push(W[rnd(W.length)]); return p.join('-'); }
  function normName(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, '-'); }
  function normPass(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, '-'); }
  function accCfg() { var c = CONFIG.account; return c && c.url && c.key ? c : null; }
  function getSes() { try { return JSON.parse(localStorage.getItem(SES_KEY) || 'null'); } catch (e) { return null; } }
  function setSes(s) { try { if (s) localStorage.setItem(SES_KEY, JSON.stringify(s)); else localStorage.removeItem(SES_KEY); } catch (e) { /* storage unavailable */ } }
  function api(path, o, token) {
    var c = accCfg(); o = o || {};
    var h = { apikey: c.key, 'Content-Type': 'application/json' };
    if (token) h.Authorization = 'Bearer ' + token;
    if (o.prefer) h.Prefer = o.prefer;
    return fetch(c.url + path, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined }).then(function (r) {
      return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; } if (!r.ok) { var m = (j && (j.msg || j.message || j.error_description || j.error)) || ('HTTP ' + r.status); var er = new Error(m); er.status = r.status; er.code = j && (j.error_code || j.code); throw er; } return j; });
    });
  }
  function sesFrom(j, name) {
    var t = j.access_token; var uid = j.user && j.user.id;
    return { access: t, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: uid, name: name };
  }
  function freshSes() {
    var s = getSes(); if (!s) return Promise.reject(new Error('signed out'));
    if (s.exp - Date.now() > 60000) return Promise.resolve(s);
    return api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh } }).then(function (j) { var n = sesFrom(j, s.name); n.uid = n.uid || s.uid; setSes(n); return n; });
  }
  function merged(a, b) {
    var out = {}, k;
    [a || {}, b || {}].forEach(function (p) { Object.keys(p).forEach(function (m) { var l = out[m] || []; (p[m] || []).forEach(function (id) { if (l.indexOf(id) < 0) l.push(id); }); out[m] = l; }); });
    return out;
  }
  function pushNow() {
    return freshSes().then(function (s) {
      return api('/rest/v1/progress?on_conflict=user_id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: [{ user_id: s.uid, data: load(), updated_at: new Date().toISOString() }] }, s.access);
    }).then(function () { syncState = 'ok'; accRefreshBtn(); }, function () { syncState = 'fail'; accRefreshBtn(); });
  }
  function syncUp() { if (!accCfg() || !getSes()) return; syncState = 'wait'; accRefreshBtn(); clearTimeout(syncTimer); syncTimer = setTimeout(pushNow, 1200); }
  function pullMerge() {
    return freshSes().then(function (s) {
      return api('/rest/v1/progress?select=data&user_id=eq.' + encodeURIComponent(s.uid), {}, s.access);
    }).then(function (rows) {
      var remote = rows && rows[0] && rows[0].data || {};
      var m = merged(load(), remote); Object.keys(m).forEach(function (k) { memory[k] = m[k]; }); save(m);
      return pushNow();
    });
  }
  function nSolved() { var p = load(), n = 0; Object.keys(p).forEach(function (k) { n += (p[k] || []).length; }); return n; }

  var accEl = null;
  function accClose() { if (accEl) { accEl.remove(); accEl = null; document.removeEventListener('keydown', accKey); } }
  function accKey(e) { if (e.key === 'Escape') accClose(); }
  function accOpen(view, arg) {
    accClose();
    var ov = el('div', 'at-acc-ov'); ov.addEventListener('click', function (e) { if (e.target === ov) accClose(); });
    var d = el('div', 'at-acc'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Physics Atlas account');
    ov.appendChild(d); document.body.appendChild(ov); accEl = ov; document.addEventListener('keydown', accKey);
    var ses = getSes();
    function head(t) { var h = el('div', 'at-acc-h'); h.appendChild(el('h3', '', t)); var x = el('button', 'at-acc-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', accClose); h.appendChild(x); d.appendChild(h); }
    function btn(t, cls, fn) { var b = el('button', 'btn' + (cls ? ' ' + cls : ''), t); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function note(t, cls) { var p = el('p', 'at-acc-note' + (cls ? ' ' + cls : ''), t); return p; }
    function field(label, type, ph) { var w = el('label', 'at-acc-f'); w.appendChild(el('span', '', label)); var i = el('input'); i.type = type; i.placeholder = ph || ''; i.autocomplete = 'off'; i.setAttribute('autocapitalize', 'off'); i.setAttribute('spellcheck', 'false'); w.appendChild(i); d.appendChild(w); return i; }
    var msg = el('p', 'at-acc-msg'); msg.setAttribute('role', 'status');
    if (ses && view !== 'created' && view !== 'done') {
      head('Your account');
      d.appendChild(note('Signed in as <b>' + ses.name + '</b>. ' + nSolved() + ' solved problems are saved to it.' + (syncState === 'fail' ? ' <b>The last save did not reach the server; it will retry.</b>' : '')));
      var row = el('div', 'at-acc-b');
      row.appendChild(btn('Download my progress file', '', function () {
        var blob = new Blob([JSON.stringify({ site: 'Physics Atlas', username: ses.name, saved: new Date().toISOString(), progress: load() }, null, 2)], { type: 'application/json' });
        var a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'physics-atlas-progress.json'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      }));
      row.appendChild(btn('Log out', '', function () {
        msg.textContent = 'Saving first…';
        pushNow().then(function () { if (syncState === 'ok') { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } memory = {}; setSes(null); accRefreshBtn(); accClose(); location.reload(); } else msg.textContent = 'Could not save to the server just now, so you were not logged out. Try again in a moment.'; });
      }));
      d.appendChild(row);
      d.appendChild(note('Logging out removes the progress from this device (it stays in your account). Remember: there is no way to reset a lost passphrase.'));
      var del = el('details', 'at-acc-del'); del.appendChild(el('summary', '', 'Delete my account and its data'));
      del.appendChild(note('This permanently deletes the account and the progress stored on the server. It cannot be undone. Progress already on this device stays here.'));
      del.appendChild(btn('Yes, delete my account now', 'danger', function () {
        freshSes().then(function (s) { return api('/rest/v1/rpc/delete_my_account', { method: 'POST', body: {} }, s.access); }).then(function () { setSes(null); accRefreshBtn(); accClose(); }, function (e) { msg.textContent = 'Could not delete: ' + e.message; });
      }));
      d.appendChild(del); d.appendChild(msg); return;
    }
    if (view === 'created') {
      head('Save these two now');
      var box = el('div', 'at-acc-cred'); box.innerHTML = '<div><small>Username</small><b>' + arg.name + '</b></div><div><small>Passphrase</small><b>' + arg.pass + '</b></div>'; d.appendChild(box);
      d.appendChild(note('<b>Write them down or take a screenshot.</b> We do not collect your email or any personal details, so there is <b>no way to reset or recover</b> them. If you lose them, your saved progress cannot be restored.', 'warn'));
      var row2 = el('div', 'at-acc-b');
      row2.appendChild(btn('Copy both', '', function () { var t = 'Physics Atlas\nUsername: ' + arg.name + '\nPassphrase: ' + arg.pass; if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { msg.textContent = 'Copied.'; }, function () { msg.textContent = 'Could not copy; please write them down.'; }); }));
      row2.appendChild(btn('Download as a text file', '', function () { var blob = new Blob(['Physics Atlas\nUsername: ' + arg.name + '\nPassphrase: ' + arg.pass + '\n\nThere is no way to reset the passphrase. Keep this file safe.\n'], { type: 'text/plain' }); var a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'physics-atlas-login.txt'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }));
      d.appendChild(row2);
      var lab = el('label', 'at-acc-chk'); var cb = el('input'); cb.type = 'checkbox'; lab.appendChild(cb); lab.appendChild(document.createTextNode(' I have saved my username and passphrase')); d.appendChild(lab);
      var go = btn('Create my account', 'primary', function () {
        if (!cb.checked) { msg.textContent = 'Please tick the box once you have saved them.'; return; }
        go.disabled = true; msg.textContent = 'Creating…';
        api('/auth/v1/signup', { method: 'POST', body: { email: arg.name + ACC_DOMAIN, password: arg.pass } }).then(function (j) {
          if (!j || !j.access_token) throw new Error('Account was created but cannot sign in yet (email confirmation is still switched on).');
          setSes(sesFrom(j, arg.name)); return pullMerge();
        }).then(function () { accRefreshBtn(); accOpen('done'); }, function (e) {
          go.disabled = false;
          if (/already|registered|exists/i.test(e.message)) { msg.textContent = 'That username was just taken. Making a new one…'; setTimeout(function () { accOpen('created', { name: genName(), pass: arg.pass }); }, 700); }
          else msg.textContent = 'Could not create the account: ' + e.message;
        });
      });
      go.disabled = false; d.appendChild(go); d.appendChild(msg); return;
    }
    if (view === 'done') {
      head('You are in');
      d.appendChild(note('Your progress is now saved to your account and will follow you to any device. Use the button at the top to see your account.'));
      d.appendChild(btn('Close', 'primary', accClose)); return;
    }
    if (view === 'login') {
      head('Log in');
      var u = field('Username', 'text', 'swift-photon-4821'), p = field('Passphrase', 'password', 'five-words-joined-by-hyphens');
      var li = btn('Log in', 'primary', function () {
        li.disabled = true; msg.textContent = 'Logging in…'; var nm = normName(u.value);
        api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: nm + ACC_DOMAIN, password: normPass(p.value) } }).then(function (j) { setSes(sesFrom(j, nm)); return pullMerge(); }).then(function () { accRefreshBtn(); accClose(); }, function (e) { li.disabled = false; msg.textContent = /invalid|credentials|400/i.test(e.message) ? 'That username and passphrase do not match.' : 'Could not log in: ' + e.message; });
      });
      d.appendChild(li); d.appendChild(msg);
      d.appendChild(note('No account yet? <a href="#" class="at-acc-link">Create one</a>.')); d.querySelector('.at-acc-link').addEventListener('click', function (e) { e.preventDefault(); accOpen('intro'); });
      u.focus(); return;
    }
    head('Save my progress');
    d.appendChild(note('You can use everything here without an account. If you want your progress saved and available from any device, create a free progress key: a random username and passphrase. No email, no name, nothing personal. We don’t spam you; this simply lets you reach your progress from anywhere and keep track of it.'));
    var r3 = el('div', 'at-acc-b');
    r3.appendChild(btn('Create my progress key', 'primary', function () { accOpen('created', { name: genName(), pass: genPass() }); }));
    r3.appendChild(btn('I already have one', '', function () { accOpen('login'); }));
    d.appendChild(r3);
    d.appendChild(note('There is no password reset, so you will be asked to save your username and passphrase.'));
  }
  function accRefreshBtn() {
    var b = document.querySelector('.at-acctbtn'); if (!b) return; var s = getSes();
    b.textContent = s ? '● ' + s.name : '☁ Save progress';
    b.title = s ? 'Your account' + (syncState === 'fail' ? ' (last save failed)' : syncState === 'wait' ? ' (saving…)' : '') : 'Save your progress to an account';
  }
  function accButton() {
    if (!accCfg()) return;
    var host = document.querySelector('.at-top-in') || document.querySelector('.bar');
    if (!host || host.querySelector('.at-acctbtn')) return;
    var b = el('button', 'at-acctbtn'); b.type = 'button'; b.addEventListener('click', function () { accOpen('intro'); }); host.appendChild(b); accRefreshBtn();
    if (getSes()) pullMerge().then(function () { try { window.dispatchEvent(new Event('atlas-progress')); } catch (e) { /* ignore */ } });
  }

  /* ---------- first-visit tour ---------- */
  var TOUR_KEY = 'atlas.tour.v1', tourState = null;
  function seen() { try { return localStorage.getItem(TOUR_KEY) === '1'; } catch (e) { return false; } }
  function setSeen() { try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) { /* the tour simply asks again next time */ } }
  function tourSteps(mode) {
    var S = [];
    if (mode === 'home') {
      S.push({ t: 'Welcome to Physics Atlas', x: 'Simulations, theory, formulae and problems for school physics, all free and all in your browser. Here is a 30-second look.' });
      if ($('#q')) S.push({ sel: '#q', t: 'Find any topic', x: 'Type a word such as lens, current or gravity and the topics narrow down as you type.' });
      if ($('#bands')) S.push({ sel: '#bands', t: 'Pick a discipline', x: 'Open a band to see its topics. The live ones show how many problems you have solved, saved in this browser only.', before: function () { var h = $('#bands .bh'); if (h && h.getAttribute('aria-expanded') !== 'true') h.click(); }, limit: 300 });
      S.push({ t: 'Now look inside a topic', x: 'Every topic has the same four parts. Let me open one and show you.', last: 'Open a sample topic', go: 'ray-optics.html?tour=1' });
    } else {
      S.push({ t: 'Four parts, one topic', x: 'Every topic is built the same way: simulate it, read the theory, keep the formulae handy, then practise. A quick walk through them.' });
      [['simulate', 'Simulate', 'Drag the sliders and press the buttons, and the physics answers at once. No lab needed. Break things freely: there is always a reset.'],
       ['theory', 'Theory', 'Plain explanations of the ideas behind what you just saw, with worked numbers. Read it with the simulation open beside you.'],
       ['formulae', 'Formula sheet', 'Every formula of the topic in one place, with what each symbol stands for.'],
       ['practice', 'Practice', 'Problems you answer right here. Stuck? Ask for a hint: first a small nudge, then more of the working, and the full solution only if you want it.']
      ].forEach(function (a) { if (document.getElementById(a[0])) S.push({ sel: a[0] === 'simulate' && $('#simulate canvas') ? '#simulate canvas' : '#' + a[0], t: a[1], x: a[2], limit: 300 }); });
      S.push({ sel: '.at-top', t: 'Jump anywhere', x: 'The top bar takes you to any part of the page. Tap Physics Atlas at the left to go back to all topics.' });
      S.push({ t: 'You are ready', x: 'Replay this tour any time with the Tour button in the top bar. Happy exploring!', last: 'Start exploring' });
    }
    return S;
  }
  function $(s) { return document.querySelector(s); }
  function endTour(finished) {
    if (!tourState) return;
    ['spot', 'pop'].forEach(function (k) { if (tourState[k] && tourState[k].parentNode) tourState[k].parentNode.removeChild(tourState[k]); });
    window.removeEventListener('resize', tourState.place); window.removeEventListener('keydown', tourState.key);
    tourState = null; setSeen();
  }
  function startTour(mode) {
    endTour(); mode = mode || (document.getElementById('bands') ? 'home' : 'module');
    var steps = tourSteps(mode), i = 0, spot = el('div', 'at-spot'), pop = el('div', 'at-pop');
    pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Physics Atlas tour');
    document.body.appendChild(spot); document.body.appendChild(pop);
    function targetRect(s) {
      var e = s.sel && $(s.sel); if (!e) return null;
      var r = e.getBoundingClientRect(), h = Math.min(r.height, s.limit || 9999);
      return { top: r.top, left: r.left, width: r.width, height: h };
    }
    function place() {
      var s = steps[i], r = targetRect(s), vw = window.innerWidth, vh = window.innerHeight, pw = Math.min(340, vw - 24);
      pop.style.width = pw + 'px';
      if (!r) { spot.style.cssText = 'top:50%;left:50%;width:0;height:0;'; pop.style.left = ((vw - pw) / 2) + 'px'; pop.style.top = Math.max(12, (vh - pop.offsetHeight) / 2) + 'px'; return; }
      var pad = 6, top = Math.max(4, r.top - pad), left = Math.max(4, r.left - pad), w = Math.min(vw - left - 4, r.width + 2 * pad), h = Math.min(vh - top - 4, r.height + 2 * pad);
      spot.style.cssText = 'top:' + top + 'px;left:' + left + 'px;width:' + w + 'px;height:' + h + 'px;';
      var ph = pop.offsetHeight, below = top + h + 12, ptop = below + ph + 8 <= vh ? below : (top - ph - 12 >= 8 ? top - ph - 12 : Math.max(8, vh - ph - 12));
      pop.style.top = ptop + 'px'; pop.style.left = Math.min(Math.max(12, left), vw - pw - 12) + 'px';
    }
    function show() {
      var s = steps[i], e = s.sel && $(s.sel);
      if (s.before) s.before();
      if (e && s.sel !== '.at-top') { var y = e.getBoundingClientRect().top + window.scrollY - 76; window.scrollTo({ top: Math.max(0, y) }); }
      else if (e) window.scrollTo({ top: 0 });
      var n = steps.length;
      pop.innerHTML = '<div class="at-pop-n">' + (i + 1) + ' of ' + n + '</div><h3>' + s.t + '</h3><p>' + s.x + '</p><div class="at-pop-b"></div>';
      var bar = pop.querySelector('.at-pop-b');
      var skip = el('button', 'at-pop-skip', 'Skip tour'); skip.type = 'button'; skip.addEventListener('click', function () { endTour(); });
      bar.appendChild(skip);
      if (i > 0) { var bk = el('button', 'btn', 'Back'); bk.type = 'button'; bk.addEventListener('click', function () { i--; show(); }); bar.appendChild(bk); }
      var nx = el('button', 'btn primary', i === n - 1 ? (s.last || 'Done') : (s.last || 'Next')); nx.type = 'button';
      nx.addEventListener('click', function () { if (i < n - 1) { i++; show(); } else { var g = s.go; endTour(); if (g) location.href = g; } });
      if (s.go && i < n - 1) { /* a navigation step is always the last one */ }
      bar.appendChild(nx);
      setTimeout(function () { place(); nx.focus({ preventScroll: true }); }, 60);
    }
    var key = function (e) { if (e.key === 'Escape') endTour(); else if (e.key === 'ArrowRight') { var b = pop.querySelector('.btn.primary'); if (b) b.click(); } else if (e.key === 'ArrowLeft') { var k = pop.querySelectorAll('.btn'); if (k.length > 1) k[0].click(); } };
    tourState = { spot: spot, pop: pop, place: place, key: key };
    window.addEventListener('resize', place); window.addEventListener('keydown', key);
    show();
  }
  function tourPrompt() {
    if (document.querySelector('.at-cover')) { setTimeout(tourPrompt, 800); return; }
    if (seen() || document.querySelector('.at-tourask')) return;
    var q = el('div', 'at-tourask');
    q.setAttribute('role', 'dialog'); q.setAttribute('aria-label', 'Take a tour');
    q.innerHTML = '<b>New to Physics Atlas?</b><span>Take a 30-second tour of what is here.</span>';
    var row = el('div', 'at-pop-b');
    var no = el('button', 'at-pop-skip', 'Not now'); no.type = 'button'; no.addEventListener('click', function () { setSeen(); q.remove(); });
    var yes = el('button', 'btn primary', 'Show me'); yes.type = 'button'; yes.addEventListener('click', function () { q.remove(); startTour(); });
    row.appendChild(no); row.appendChild(yes); q.appendChild(row); document.body.appendChild(q);
  }
  function tourButton() {
    var host = document.querySelector('.at-top-in') || document.querySelector('.bar');
    if (!host || host.querySelector('.at-tourbtn')) return;
    var b = el('button', 'at-tourbtn', '✦ Tour'); b.type = 'button'; b.title = 'Take a short tour of Physics Atlas';
    b.addEventListener('click', function () { startTour(); });
    host.appendChild(b);
  }
  function siteInit() {
    brandMark(); loadCounter();
    var auto = /[?&]tour=1\b/.test(location.search);
    setTimeout(function () { tourButton(); accButton(); if (auto) startTour('module'); else setTimeout(tourPrompt, 900); }, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', siteInit); else siteInit();

  window.Atlas = {
    CATALOG: CATALOG, find: find, el: el, shuffle: shuffle, pick: pick,
    solved: solvedList, isSolved: isSolved, mark: mark, top: top, quiz: quiz, tour: startTour, CONFIG: CONFIG
  };
})();
