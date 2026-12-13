/* Lab bench: Hall-effect measurement of drift speed */
(function(){var e=1.602176634e-19;Atlas.lab({module:'dv1',title:'Hall effect and drift speed: lab report',
inputs:[{k:'I',label:'Current through the strip',unit:'A',min:0.1,max:10,step:0.5,def:5,d:1},{k:'B',label:'Magnetic field',unit:'T',min:0.1,max:1.5,step:0.1,def:1,d:1},{k:'t',label:'Strip thickness',unit:'um',min:20,max:500,step:20,def:100,d:0},{k:'n',label:'Free electrons per m3',unit:'x1e28',min:0.0001,max:20,step:0.5,def:8.49,d:2},{k:'A',label:'Cross-section area',unit:'mm2',min:0.2,max:5,step:0.2,def:1,d:1}],
outputs:[{k:'VH',label:'Hall voltage',unit:'uV',d:3},{k:'vd',label:'Drift speed',unit:'mm/s',d:4},{k:'J',label:'Current density',unit:'A/mm2',d:3}],
instruments:[{n:'General-purpose multimeter (0.1 mV)',lc:100},{n:'Nanovoltmeter (1 nV)',lc:0.001}],
measure:function(v,ins){var n=v.n*1e28,VH=v.I*v.B/(n*e*v.t*1e-6)*1e6,lc=ins?ins.lc:0.001;return{VH:Math.round(VH/lc)*lc,vd:v.I/(n*e*v.A*1e-6)*1000,J:v.I/v.A};},
note:'Hall voltage is proportional to I and B and inversely proportional to the thickness and to n. A multimeter that reads to 0.1 mV shows 0 for a metal; the nanovoltmeter resolves it.'});})();
