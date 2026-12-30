# Physics Atlas: a free virtual physics lab

**Open the lab: https://physicslabsimulator.github.io/Physics-Atlas/**

Physics Atlas is a free virtual physics lab that runs in the browser: 92 interactive physics simulations and practicals for classes 8 to 12. Every topic has a working simulation, the theory behind it, a formula sheet and practice problems with step-by-step hints. There is nothing to install.

## Popular simulations

**Measuring instruments**
- [Screw gauge simulator](https://physicslabsimulator.github.io/Physics-Atlas/screw-gauge.html): least count, zero error and readings
- [Vernier caliper simulator](https://physicslabsimulator.github.io/Physics-Atlas/vernier-calipers.html)
- [Spherometer simulator](https://physicslabsimulator.github.io/Physics-Atlas/spherometer.html)
- [Digital multimeter simulator](https://physicslabsimulator.github.io/Physics-Atlas/multimeter.html)

**Class 11 and 12 physics practicals**
- [Simple pendulum experiment](https://physicslabsimulator.github.io/Physics-Atlas/simple-pendulum.html)
- [Metre bridge experiment](https://physicslabsimulator.github.io/Physics-Atlas/metre-bridge.html)
- [Potentiometer: comparing the EMFs of two cells](https://physicslabsimulator.github.io/Physics-Atlas/ratio-of-emfs-potentiometer.html)
- [Convex lens by the u-v method](https://physicslabsimulator.github.io/Physics-Atlas/convex-lens-uv-method.html)
- [Resonance tube: speed of sound](https://physicslabsimulator.github.io/Physics-Atlas/resonance-air-column.html)
- [Sonometer experiment](https://physicslabsimulator.github.io/Physics-Atlas/sonometer.html)

**Concepts**
- [Online circuit simulator](https://physicslabsimulator.github.io/Physics-Atlas/circuit-sandbox.html)
- [Ray optics simulator](https://physicslabsimulator.github.io/Physics-Atlas/ray-optics.html)
- [Young's double slit simulator](https://physicslabsimulator.github.io/Physics-Atlas/young-double-slit.html)
- [Photoelectric effect simulator](https://physicslabsimulator.github.io/Physics-Atlas/photoelectric-effect.html)
- [Hydrogen spectrum simulator](https://physicslabsimulator.github.io/Physics-Atlas/bohr-spectra.html)
- [Solar system simulator](https://physicslabsimulator.github.io/Physics-Atlas/solar-system.html)

The [home page](https://physicslabsimulator.github.io/Physics-Atlas/) lists all of them by subject.

## Privacy

The simulations run in the visitor's own browser and progress is saved there. Signing in with a progress key, to carry progress to another device, is optional and needs no email. Visits are counted with GoatCounter.

## Updating the site

Replace or add the topic's `.html` file. If the topic is new, also add it to the catalogue in `atlas.js` and add a line for it (search title and description) to `tools/seo/pages.txt`. Then run:

```
node tools/seo/build.js
```

This refreshes the titles, descriptions, links between pages and `sitemap.xml`. Pushing to `main` republishes the site within a minute or two.
