/* Lab bench: method of mixtures */
(function(){Atlas.lab({module:'cal1',title:'Calorimetry: lab report',
inputs:[{k:'mw',label:'Mass of water in the calorimeter',unit:'g',min:50,max:300,step:25,def:150,d:0},{k:'Tw',label:'Starting temperature of the water',unit:'C',min:15,max:35,step:1,def:25,d:1},{k:'ms',label:'Mass of the hot metal',unit:'g',min:50,max:300,step:25,def:150,d:0},{k:'Ts',label:'Temperature of the hot metal',unit:'C',min:60,max:100,step:5,def:98,d:1},{k:'cs',label:'Specific heat of the metal',unit:'J/(kg K)',min:100,max:900,step:25,def:385,d:0}],
outputs:[{k:'Tf',label:'Final temperature of the mixture',unit:'C',d:2},{k:'dT',label:'Rise in temperature of the water',unit:'C',d:2},{k:'cest',label:'Specific heat found from the readings',unit:'J/(kg K)',d:0}],
instruments:[{n:'Mercury thermometer (1 C)',lc:1},{n:'Digital thermometer (0.1 C)',lc:0.1}],
measure:function(v,ins){var cw=4186,mc=0.05,cc=385,mw=v.mw/1000,ms=v.ms/1000,Tf=(mw*cw*v.Tw+mc*cc*v.Tw+ms*v.cs*v.Ts)/(mw*cw+mc*cc+ms*v.cs),lc=ins?ins.lc:0.1,Tr=Math.round(Tf/lc)*lc,cest=(mw*cw+mc*cc)*(Tr-v.Tw)/(ms*(v.Ts-Tr));return{Tf:Tr,dT:Tr-v.Tw,cest:cest};},
note:'The metal gives up heat and the water and the copper calorimeter take it: m(s) c(s) (Ts - Tf) = (m(w) c(w) + water equivalent of the calorimeter) (Tf - Tw). Heat lost to the air is ignored here.'});})();
