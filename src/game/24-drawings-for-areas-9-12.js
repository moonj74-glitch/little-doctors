// ---------- Drawings for areas 9–12 ----------
var PEE = ["#c98a14", "#e3b63a", "#f2dc7a", "#f7eebc"];
DRAW.urineCup = function(a){
  var c = PEE[a.shade];
  var w = a.wide ? 180 : 60, dx = a.wide ? 60 : 0;
  var s = '<svg viewBox="0 0 '+w+' 70" aria-hidden="true"><rect width="'+w+'" height="70" rx="8" fill="#f7fbfa"/>';
  s += '<path d="M'+(14+dx)+' 14 L'+(46+dx)+' 14 L'+(42+dx)+' 60 L'+(18+dx)+' 60 Z" fill="#ffffff" stroke="#9fb3bb" stroke-width="1.5"/>';
  s += '<path d="M'+(16+dx)+' 28 L'+(44+dx)+' 28 L'+(42+dx)+' 60 L'+(18+dx)+' 60 Z" fill="'+c+'"/>';
  if(a.label) s += '<text x="'+(30+dx)+'" y="68" font-size="6.5" fill="#4d6b64" text-anchor="middle">'+a.label+'</text>';
  return s + '</svg>';
};

MODELS.hydration = function(v){
  var idx = v <= 25 ? 0 : v <= 50 ? 1 : v <= 75 ? 2 : 3;
  var s = '<svg viewBox="0 0 240 140" aria-hidden="true"><rect width="240" height="140" rx="12" fill="#f7fbfa"/>';
  var drops = 1 + idx;
  for(var i=0;i<drops;i++) s += '<text x="'+(24+i*22)+'" y="34" font-size="18">💧</text>';
  s += '<text x="60" y="56" font-size="8.5" fill="#1f3b36" text-anchor="middle" font-weight="700">water drunk today</text>';
  s += '<ellipse cx="128" cy="78" rx="18" ry="26" fill="#b5524c"/><ellipse cx="128" cy="78" rx="8" ry="14" fill="#e8a29c"/>';
  s += '<text x="128" y="118" font-size="8.5" fill="#1f3b36" text-anchor="middle" font-weight="700">kidney</text>';
  s += '<path d="M150 78 L170 78" stroke="#9fb3bb" stroke-width="3" stroke-dasharray="4 3"/>';
  s += '<path d="M178 52 L216 52 L212 116 L182 116 Z" fill="#ffffff" stroke="#9fb3bb" stroke-width="1.5"/>';
  s += '<path d="M180 72 L214 72 L212 116 L182 116 Z" fill="'+PEE[idx]+'"/>';
  s += '<text x="197" y="132" font-size="8.5" fill="#1f3b36" text-anchor="middle" font-weight="700">pee colour</text>';
  return s + '</svg>';
};

DRAW.dipstick = function(a){
  var pads = a.pads || [];
  var s = '<svg viewBox="0 0 220 60" aria-hidden="true"><rect width="220" height="60" rx="10" fill="#eef2f4"/>';
  s += '<rect x="10" y="22" width="200" height="16" rx="3" fill="#ffffff" stroke="#b9c7cc"/>';
  pads.forEach(function(p, i){
    s += '<rect x="'+(30+i*44)+'" y="20" width="24" height="20" rx="3" fill="'+p.color+'" stroke="#9fb3bb"/>';
    s += '<text x="'+(42+i*44)+'" y="52" font-size="7" fill="#1f3b36" text-anchor="middle">'+p.label+'</text>';
  });
  return s + '</svg>';
};

DRAW.skinPrick = function(a){
  var s = '<svg viewBox="0 0 240 100" aria-hidden="true"><rect width="240" height="100" rx="12" fill="#eef6f3"/>';
  s += '<rect x="14" y="20" width="212" height="56" rx="28" fill="#f1d7c3"/>';
  (a.spots || []).forEach(function(p, i){
    var x = 44 + i*52;
    if(p.bump) s += '<circle cx="'+x+'" cy="48" r="'+p.bump+'" fill="#f2a3a3" stroke="#d9534f" stroke-width="1.2"/>';
    s += '<circle cx="'+x+'" cy="48" r="2" fill="#8a4b3a"/>';
    s += '<text x="'+x+'" y="92" font-size="7.5" fill="#1f3b36" text-anchor="middle" font-weight="700">'+p.label+'</text>';
  });
  s += '<text x="120" y="14" font-size="8" fill="#4d6b64" text-anchor="middle">Olu’s forearm after about 15–20 minutes (drawing)</text>';
  return s + '</svg>';
};

DRAW.armShot = function(stage){
  var s = '<svg viewBox="0 0 220 110" aria-hidden="true"><rect width="220" height="110" rx="12" fill="#eef6f3"/>';
  s += '<rect x="20" y="36" width="180" height="40" rx="20" fill="#e8b98f"/>';
  s += '<text x="110" y="102" font-size="8" fill="#1f3b36" text-anchor="middle" font-weight="700">Isla’s upper arm (close-up)</text>';
  if(stage >= 1) s += '<circle cx="110" cy="56" r="14" fill="#ffffff" opacity=".45"/><text x="128" y="44" font-size="10">✨</text>';
  if(stage >= 2) s += '<circle cx="110" cy="56" r="1.8" fill="#b3261e"/>';
  if(stage >= 3) s += '<rect x="98" y="49" width="24" height="14" rx="4" fill="#ffd166" stroke="#e8a829"/><text x="110" y="59" font-size="7" text-anchor="middle">⭐</text>';
  return s + '</svg>';
};

DRAW.growthChart = function(){
  var s = '<svg viewBox="0 0 252 150" aria-hidden="true"><rect width="252" height="150" rx="10" fill="#f7fbfa"/>';
  s += '<text x="120" y="14" font-size="9" font-weight="800" fill="#1f3b36" text-anchor="middle">Eli’s growth chart (height, simplified)</text>';
  s += '<line x1="30" y1="130" x2="226" y2="130" stroke="#9db8b0"/><line x1="30" y1="22" x2="30" y2="130" stroke="#9db8b0"/>';
  [[0,'90th'],[1,'50th'],[2,'10th']].forEach(function(r){
    var off = r[0]*22;
    s += '<path d="M30 '+(108+off)+' Q120 '+(70+off)+' 226 '+(34+off)+'" stroke="#cdeee5" stroke-width="7" fill="none"/>';
    s += '<text x="228" y="'+(34+off)+'" font-size="7" fill="#4d6b64">'+r[1]+'</text>';
  });
  [[52,121],[96,104],[140,90],[184,76]].forEach(function(p){ s += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.5" fill="#e85f41"/>'; });
  s += '<text x="128" y="144" font-size="7.5" fill="#4d6b64" text-anchor="middle">age →  (one dot for each yearly checkup)</text>';
  s += '<text x="14" y="76" font-size="7.5" fill="#4d6b64" transform="rotate(-90 14 76)">height →</text>';
  return s + '</svg>';
};

DRAW.glucoseMeter = function(a){
  var pos = a.level;
  var s = '<svg viewBox="0 0 220 110" aria-hidden="true"><rect width="220" height="110" rx="12" fill="#eef3f6"/>';
  s += '<rect x="40" y="10" width="140" height="70" rx="12" fill="#1d2b33"/>';
  s += '<text x="110" y="34" font-size="9" fill="#9fb3bb" text-anchor="middle">blood sugar check</text>';
  s += '<rect x="56" y="44" width="36" height="14" fill="#f6a6a6"/><rect x="92" y="44" width="36" height="14" fill="#7ed3a1"/><rect x="128" y="44" width="36" height="14" fill="#ffd166"/>';
  s += '<text x="74" y="72" font-size="7" fill="#cfdde3" text-anchor="middle">low</text><text x="110" y="72" font-size="7" fill="#cfdde3" text-anchor="middle">target</text><text x="146" y="72" font-size="7" fill="#cfdde3" text-anchor="middle">high</text>';
  var x = 56 + pos*108;
  s += '<path d="M'+x+' 40 L'+(x-5)+' 32 L'+(x+5)+' 32 Z" fill="#ffffff"/>';
  s += '<text x="110" y="100" font-size="7.5" fill="#4d6b64" text-anchor="middle">example only — the diabetes team sets real targets</text>';
  return s + '</svg>';
};

DRAW.teeth = function(){
  var s = '<svg viewBox="0 0 220 150" aria-hidden="true"><rect width="220" height="150" rx="12" fill="#f9e0e3"/>';
  s += '<path d="M30 60 Q110 6 190 60" stroke="#e8909f" stroke-width="22" fill="none" stroke-linecap="round"/>';
  s += '<path d="M30 92 Q110 146 190 92" stroke="#e8909f" stroke-width="22" fill="none" stroke-linecap="round"/>';
  for(var i=0;i<8;i++){
    var t = i/7, ux = 34 + t*152, uy = 60 - Math.sin(t*Math.PI)*40, ly = 92 + Math.sin(t*Math.PI)*40;
    s += '<rect x="'+(ux-8)+'" y="'+(uy-9)+'" width="16" height="16" rx="5" fill="#ffffff" stroke="#d8d0c4"/>';
    s += '<rect x="'+(ux-8)+'" y="'+(ly-7)+'" width="16" height="16" rx="5" fill="#ffffff" stroke="#d8d0c4"/>';
  }
  s += '<ellipse cx="110" cy="78" rx="34" ry="14" fill="#e8775c"/>';
  s += '<text x="110" y="81" font-size="8" fill="#ffffff" text-anchor="middle" font-weight="800">tongue</text>';
  return s + '</svg>';
};

DRAW.decayStages = function(){
  var s = '<svg viewBox="0 0 240 112" aria-hidden="true"><rect width="240" height="112" rx="12" fill="#f7fbfa"/>';
  var tooth = function(x){ return '<path d="M'+(x+18)+' 30 Q'+(x+18)+' 16 '+(x+31)+' 16 L'+(x+47)+' 16 Q'+(x+60)+' 16 '+(x+60)+' 30 L'+(x+60)+' 52 L'+(x+52)+' 72 L'+(x+45)+' 56 L'+(x+33)+' 56 L'+(x+26)+' 72 L'+(x+18)+' 52 Z" fill="#f4efe6" stroke="#cfc6b8" stroke-width="1.5"/>'; };
  var panels = [
    [2, '1 · Early white spot', 'fluoride can help repair it'],
    [82, '2 · A hole (cavity)', 'brushing can’t fix it'],
    [162, '3 · Filling', 'a dentist fills the hole']
  ];
  panels.forEach(function(p, i){
    var x = p[0];
    s += tooth(x);
    if(i === 0) s += '<ellipse cx="'+(x+42)+'" cy="28" rx="8" ry="6" fill="#ffffff" stroke="#9fb3bb" stroke-dasharray="2 1.5"/>';
    if(i === 1) s += '<ellipse cx="'+(x+42)+'" cy="26" rx="8" ry="7" fill="#5b4636"/>';
    if(i === 2) s += '<ellipse cx="'+(x+42)+'" cy="26" rx="8" ry="7" fill="#c9d3d8" stroke="#9fb3bb"/>';
    s += '<text x="'+(x+39)+'" y="88" font-size="7" font-weight="800" fill="#1f3b36" text-anchor="middle">'+p[1]+'</text>';
    s += '<text x="'+(x+39)+'" y="99" font-size="6.5" fill="#4d6b64" text-anchor="middle">'+p[2]+'</text>';
  });
  s += '<text x="80" y="44" font-size="10" fill="#9fb3bb" text-anchor="middle">→</text><text x="160" y="44" font-size="10" fill="#9fb3bb" text-anchor="middle">→</text>';
  return s + '</svg>';
};

DRAW.toothXray = function(a){
  var s = '<svg viewBox="0 0 80 100" aria-hidden="true"><rect width="80" height="100" rx="8" fill="'+XR_BG+'"/>';
  s += '<path d="M8 20 Q8 10 20 10 L32 10 Q38 10 38 20 L38 54 L30 90 L24 62 L16 90 L8 54 Z" fill="'+XR_BONE+'"/>';
  s += '<path d="M42 20 Q42 10 54 10 L66 10 Q72 10 72 20 L72 54 L64 90 L58 62 L50 90 L42 54 Z" fill="'+XR_BONE+'"/>';
  s += '<rect x="18" y="20" width="10" height="26" rx="4" fill="#9fb3bb" opacity=".6"/><rect x="52" y="20" width="10" height="26" rx="4" fill="#9fb3bb" opacity=".6"/>';
  if(a.cavity) s += '<ellipse cx="40" cy="26" rx="5" ry="7" fill="#33464f"/>';
  s += '<text x="40" y="98" font-size="6" fill="#9fb3bb" text-anchor="middle">bitewing X-ray (drawing)</text>';
  return s + '</svg>';
};

DRAW.toothStages = function(stage){
  var s = '<svg viewBox="0 0 220 120" aria-hidden="true"><rect width="220" height="120" rx="12" fill="#eef6f3"/>';
  s += '<path d="M70 30 Q70 14 90 14 L130 14 Q150 14 150 30 L150 70 L134 110 L122 76 L98 76 L86 110 L70 70 Z" fill="#ffffff" stroke="#d8d0c4" stroke-width="2"/>';
  if(stage >= 1) s += '<ellipse cx="110" cy="50" rx="56" ry="40" fill="#9fd3f0" opacity=".3"/>';
  if(stage === 0 || stage === 1) s += '<ellipse cx="116" cy="30" rx="10" ry="8" fill="#5b4636"/>';
  if(stage === 2) s += '<ellipse cx="116" cy="30" rx="11" ry="9" fill="#f3e9e9" stroke="#c9b6b6"/>';
  if(stage >= 3) s += '<ellipse cx="116" cy="30" rx="11" ry="9" fill="#e6ecef" stroke="#b9c7cc"/>';
  if(stage >= 4) s += '<text x="170" y="40" font-size="16">✨</text>';
  s += '<text x="110" y="116" font-size="8" fill="#1f3b36" text-anchor="middle" font-weight="700">Tomás’s back tooth (close-up)</text>';
  return s + '</svg>';
};

DRAW.toothParts = function(){
  var s = '<svg viewBox="0 0 220 140" aria-hidden="true"><rect width="220" height="140" rx="12" fill="#f7fbfa"/>';
  s += '<rect x="20" y="86" width="180" height="50" fill="#f2b8c6"/>';
  s += '<path d="M70 30 Q70 12 92 12 L128 12 Q150 12 150 30 L150 86 L138 134 L120 96 L100 96 L82 134 L70 86 Z" fill="#ffffff" stroke="#d8d0c4" stroke-width="2"/>';
  s += '<path d="M80 34 Q80 22 96 22 L124 22 Q140 22 140 34 L140 84 L128 126 L118 92 L102 92 L92 126 L80 84 Z" fill="#f6e7c8"/>';
  s += '<path d="M98 40 L122 40 L120 92 L114 120 L106 120 L100 92 Z" fill="#e8909f"/>';
  s += '<text x="160" y="22" font-size="8" fill="#1f3b36">enamel</text><text x="160" y="52" font-size="8" fill="#1f3b36">dentin</text>';
  s += '<text x="160" y="72" font-size="8" fill="#1f3b36">pulp</text><text x="30" y="100" font-size="8" fill="#1f3b36">gum</text><text x="150" y="128" font-size="8" fill="#1f3b36">root</text>';
  return s + '</svg>';
};

MODELS.teethAge = function(v){
  var age = Math.round(4 + v/100*9);
  var swapped = age <= 5 ? 0 : age >= 13 ? 10 : Math.round((age-5)/8*10);
  var s = '<svg viewBox="0 0 240 120" aria-hidden="true"><rect width="240" height="120" rx="12" fill="#f9e0e3"/>';
  s += '<text x="120" y="18" font-size="11" font-weight="800" fill="#1f3b36" text-anchor="middle">Age about '+age+'</text>';
  var order = [4,5,3,6,2,7,1,8,0,9];
  for(var i=0;i<10;i++){
    var t = i/9, x = 30 + t*180, y = 70 - Math.sin(t*Math.PI)*34;
    var adult = order.indexOf(i) < swapped;
    s += '<rect x="'+(x-(adult ? 9 : 6))+'" y="'+(y-(adult ? 10 : 7))+'" width="'+(adult ? 18 : 12)+'" height="'+(adult ? 20 : 14)+'" rx="5" fill="'+(adult ? '#ffffff' : '#fff6e6')+'" stroke="'+(adult ? '#9fb3bb' : '#e8c8a0')+'"/>';
  }
  s += '<rect x="44" y="96" width="12" height="10" rx="4" fill="#fff6e6" stroke="#e8c8a0"/><text x="60" y="105" font-size="8" fill="#1f3b36">baby tooth</text>';
  s += '<rect x="132" y="94" width="14" height="14" rx="4" fill="#ffffff" stroke="#9fb3bb"/><text x="150" y="105" font-size="8" fill="#1f3b36">adult tooth</text>';
  return s + '</svg>';
};
