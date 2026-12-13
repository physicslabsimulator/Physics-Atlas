/* Lab bench for the simple pendulum */
(function () {
  var PN = window.PN, G = 9.8;
  Atlas.lab({
    module: 'pen1', title: 'Simple pendulum: lab report',
    inputs: [
      { k: 'L', label: 'Length of pendulum (to centre of bob)', unit: 'cm', min: 20, max: 150, step: 5, def: 80, d: 1 },
      { k: 'A', label: 'Amplitude', unit: 'deg', min: 1, max: 40, step: 1, def: 5, d: 1 },
      { k: 'g', label: 'Acceleration due to gravity (the lab planet)', unit: 'm/s2', min: 1, max: 25, step: 0.1, def: 9.8, d: 2 }
    ],
    outputs: [
      { k: 'T', label: 'Time period T', unit: 's', d: 3 },
      { k: 't20', label: 'Time for 20 oscillations', unit: 's', d: 2 },
      { k: 'T2', label: 'T squared', unit: 's2', d: 3 }
    ],
    instruments: [
      { n: 'Hand stopwatch', lc: 0.1 },
      { n: 'Photogate timer', lc: 0.001 }
    ],
    measure: function (v, ins) {
      var a = v.A * Math.PI / 180, T0 = 2 * Math.PI * Math.sqrt(v.L / 100 / v.g), T = T0 * (1 + a * a / 16 + 11 * Math.pow(a, 4) / 3072);
      var lc = ins ? ins.lc : 0.01, t20 = Math.round(20 * T / lc) * lc, Tm = t20 / 20;
      return { T: Tm, t20: t20, T2: Tm * Tm };
    },
    note: 'A hand stopwatch cannot be read finer than 0.1 s, so timing 20 swings spreads the period; the photogate resolves 1 ms. Try plotting T2 against L: the slope is 4 pi squared over g.'
  });
})();
