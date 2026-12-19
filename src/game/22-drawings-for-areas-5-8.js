// ---------- Drawings for areas 5–8 ----------
DRAW.myPlate = function(){
  var s = '<svg viewBox="0 0 220 140" aria-hidden="true"><rect width="220" height="140" rx="12" fill="#f7fbfa"/>';
  s += '<circle cx="100" cy="72" r="56" fill="#ffffff" stroke="#b9c7cc" stroke-width="2"/>';
  s += '<path d="M100 72 L100 16 A56 56 0 0 1 152 52 Z" fill="#ff8f74"/>';
  s += '<path d="M100 72 L152 52 A56 56 0 0 1 120 124 Z" fill="#ffc24b"/>';
  s += '<path d="M100 72 L120 124 A56 56 0 0 1 46 92 Z" fill="#c9b6f2"/>';
  s += '<path d="M100 72 L46 92 A56 56 0 0 1 100 16 Z" fill="#7ed3a1"/>';
  s += '<circle cx="182" cy="40" r="18" fill="#7fc7e8"/>';
  s += '<text x="118" y="44" font-size="8" font-weight="800" fill="#1f3b36" text-anchor="middle">fruits</text>';
  s += '<text x="132" y="88" font-size="8" font-weight="800" fill="#1f3b36" text-anchor="middle">grains</text>';
  s += '<text x="88" y="104" font-size="8" font-weight="800" fill="#1f3b36" text-anchor="middle">protein</text>';
  s += '<text x="74" y="56" font-size="8" font-weight="800" fill="#1f3b36" text-anchor="middle">veggies</text>';
  s += '<text x="182" y="43" font-size="8" font-weight="800" fill="#1f3b36" text-anchor="middle">dairy</text>';
  return s + '</svg>';
};

DRAW.ultrasound = function(a){
  var s = '<svg viewBox="0 0 80 110" aria-hidden="true"><rect width="80" height="110" rx="8" fill="#101417"/>';
  s += '<path d="M40 6 L76 92 Q40 104 4 92 Z" fill="#2c3438"/>';
  [[22,40],[56,46],[30,70],[52,78],[40,58]].forEach(function(p){ s += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="#4a565c"/>'; });
  if(a.swollen){
    s += '<ellipse cx="44" cy="62" rx="16" ry="10" fill="#1b1f22" stroke="#d7dde0" stroke-width="3"/>';
    s += '<text x="40" y="104" font-size="6.5" fill="#cfdde3" text-anchor="middle">swollen tube</text>';
  } else {
    s += '<ellipse cx="44" cy="62" rx="8" ry="4" fill="#1b1f22" stroke="#9fb3bb" stroke-width="1.5"/>';
    s += '<text x="40" y="104" font-size="6.5" fill="#cfdde3" text-anchor="middle">thin tube</text>';
  }
  return s + '</svg>';
};

DRAW.surgeryStages = function(stage){
  var s = '<svg viewBox="0 0 220 130" aria-hidden="true"><rect width="220" height="130" rx="12" fill="#e7f4f7"/>';
  s += '<rect x="20" y="70" width="180" height="40" rx="10" fill="#9fd3f0"/>';
  s += '<ellipse cx="110" cy="72" rx="62" ry="22" fill="#f3c9a0"/>';
  s += '<text x="110" y="124" font-size="8" fill="#1f3b36" text-anchor="middle" font-weight="700">operating room (simplified)</text>';
  if(stage >= 1) s += '<text x="30" y="40" font-size="20">🧼</text>';
  if(stage >= 2) s += '<text x="186" y="40" font-size="20">😴</text><text x="176" y="56" font-size="7" fill="#1f3b36">asleep</text>';
  if(stage >= 3) [[92,70],[110,64],[128,70]].forEach(function(p){ s += '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="#b3261e"/>'; });
  if(stage >= 4) s += '<rect x="70" y="18" width="80" height="40" rx="6" fill="#1d2b33"/><ellipse cx="110" cy="38" rx="20" ry="9" fill="#e06666"/><text x="110" y="15" font-size="7" text-anchor="middle" fill="#1f3b36">camera screen</text>';
  if(stage >= 5) [[92,70],[110,64],[128,70]].forEach(function(p){ s += '<rect x="'+(p[0]-6)+'" y="'+(p[1]-4)+'" width="12" height="8" rx="2" fill="#fff7e8" stroke="#e8a829"/>'; });
  return s + '</svg>';
};

DRAW.eyeRed = function(a){
  var s = '<svg viewBox="0 0 80 70" aria-hidden="true"><rect width="80" height="70" rx="8" fill="#f3e4d7"/>';
  s += '<path d="M6 35 Q40 4 74 35 Q40 66 6 35 Z" fill="'+(a.pink ? '#f6b3b3' : '#ffffff')+'" stroke="#8a4b3a" stroke-width="2"/>';
  if(a.pink){
    s += '<path d="M14 30 Q20 34 26 31 M58 30 Q62 36 68 33 M18 42 Q24 40 28 44" stroke="#d9534f" stroke-width="1.2" fill="none"/>';
    s += '<path d="M12 40 Q20 48 30 46" stroke="#e8d58a" stroke-width="3" fill="none" opacity=".9"/>';
  }
  s += '<circle cx="40" cy="35" r="13" fill="#6b4a35"/><circle cx="40" cy="35" r="6" fill="#111"/><circle cx="36" cy="31" r="2" fill="#fff"/>';
  s += '<text x="40" y="66" font-size="6.5" fill="#4d6b64" text-anchor="middle">'+(a.pink ? 'pink and crusty' : 'clear and white')+'</text>';
  return s + '</svg>';
};

DRAW.chestXray = function(a){
  var s = '<svg viewBox="0 0 90 110" aria-hidden="true"><rect width="90" height="110" rx="8" fill="'+XR_BG+'"/>';
  s += '<ellipse cx="27" cy="54" rx="17" ry="34" fill="#2b3c45"/><ellipse cx="63" cy="54" rx="17" ry="34" fill="#2b3c45"/>';
  for(var i=0;i<5;i++){ s += '<path d="M10 '+(28+i*12)+' Q27 '+(22+i*12)+' 44 '+(28+i*12)+' M46 '+(28+i*12)+' Q63 '+(22+i*12)+' 80 '+(28+i*12)+'" stroke="#b9c8cf" stroke-width="2" fill="none" opacity=".75"/>'; }
  s += '<rect x="42" y="14" width="6" height="80" rx="3" fill="#cfdde3"/>';
  s += '<ellipse cx="50" cy="70" rx="13" ry="11" fill="#cfdde3" opacity=".55"/>';
  if(a.patch) s += '<ellipse cx="64" cy="74" rx="12" ry="12" fill="#ffffff" opacity=".7"/>';
  s += '<text x="45" y="106" font-size="6" fill="#9fb3bb" text-anchor="middle">chest X-ray (drawing)</text>';
  return s + '</svg>';
};

DRAW.peakFlow = function(a){
  // Scale runs 0–100% of the personal best, so the zones and the arrow sit where the numbers say.
  var X0 = 20, W = 200, x = function(p){ return X0 + W * p / 100; };
  var pct = Math.max(0, Math.min(100, a.pct));
  var s = '<svg viewBox="0 0 240 100" aria-hidden="true"><rect width="240" height="100" rx="10" fill="#f7fbfa"/>';
  s += '<text x="120" y="11" font-size="8.5" font-weight="800" fill="#1f3b36" text-anchor="middle">Noah’s peak flow, compared with his personal best</text>';
  s += '<rect x="'+x(0)+'" y="34" width="'+(x(50)-x(0))+'" height="18" fill="#f6a6a6"/>';
  s += '<rect x="'+x(50)+'" y="34" width="'+(x(80)-x(50))+'" height="18" fill="#ffd166"/>';
  s += '<rect x="'+x(80)+'" y="34" width="'+(x(100)-x(80))+'" height="18" fill="#7ed3a1"/>';
  [[25,'Red','under 50%'],[65,'Yellow','50–79%'],[90,'Green','80%+']].forEach(function(z){
    s += '<text x="'+x(z[0])+'" y="22" font-size="7" font-weight="800" fill="#1f3b36" text-anchor="middle">'+z[1]+'</text>';
    s += '<text x="'+x(z[0])+'" y="31" font-size="6.5" fill="#1f3b36" text-anchor="middle">'+z[2]+'</text>';
  });
  [0,50,80,100].forEach(function(t){ s += '<text x="'+x(t)+'" y="60" font-size="6" fill="#4d6b64" text-anchor="middle">'+t+'%</text>'; });
  var ax = x(pct);
  s += '<path d="M'+ax+' 53 L'+(ax-6)+' 66 L'+(ax+6)+' 66 Z" fill="#1f3b36"/>';
  s += '<text x="'+Math.max(60, Math.min(180, ax))+'" y="77" font-size="7.5" font-weight="800" fill="#1f3b36" text-anchor="middle">'+a.label+': about '+pct+'%</text>';
  s += '<text x="120" y="92" font-size="6.5" fill="#4d6b64" text-anchor="middle">100% = his personal best, from a time his asthma was well controlled</text>';
  return s + '</svg>';
};

DRAW.spacerStages = function(stage, opts){
  // Pressurized metered-dose inhaler with a mouthpiece spacer, shown one stage at a time (0–6).
  // opts.attached: the hands-on version has fitted the inhaler but not shaken it yet.
  var inSpacer = stage >= 2 || !!(opts && opts.attached);
  var captions = ["Cap on.", "Cap off.", "In the spacer, and shaken.", "Breathe out, away from the spacer.",
    "Lips sealed around the mouthpiece.", "Press once: the puff goes into the spacer.", "Slow, deep breath in — right away."];
  var s = '<svg viewBox="0 0 240 124" aria-hidden="true"><rect width="240" height="124" rx="12" fill="#eef6f3"/>';
  s += '<rect x="80" y="48" width="96" height="26" rx="13" fill="#d7ecf7" stroke="#5fb8e0" stroke-width="2"/>';
  s += '<rect x="176" y="53" width="16" height="16" rx="4" fill="#7fc7e8"/>';
  s += '<text x="128" y="44" font-size="7" fill="#1f3b36" text-anchor="middle">spacer</text>';
  var cx = inSpacer ? 52 : 14;
  s += '<rect x="'+cx+'" y="18" width="18" height="40" rx="4" fill="#4a6fa5"/>';
  s += '<rect x="'+(cx-2)+'" y="54" width="'+(inSpacer ? 34 : 28)+'" height="14" rx="3" fill="#6f8fbd"/>';
  s += '<text x="'+(cx+9)+'" y="13" font-size="7" fill="#1f3b36" text-anchor="middle">inhaler</text>';
  if(stage < 1) s += '<rect x="'+(cx+24)+'" y="53" width="6" height="16" rx="2" fill="#2e4f7a"/>';
  else s += '<rect x="16" y="94" width="12" height="7" rx="2" fill="#2e4f7a"/><text x="22" y="91" font-size="6.5" fill="#4d6b64" text-anchor="middle">cap</text>';
  if(stage === 2 || (stage === 1 && inSpacer)) s += '<path d="M'+(cx-6)+' 24 l-4 4 l4 4 M'+(cx+24)+' 24 l4 4 l-4 4" stroke="#1f3b36" stroke-width="1.5" fill="none"/><text x="'+(cx+9)+'" y="80" font-size="7" font-weight="800" fill="#1f3b36" text-anchor="middle">shake</text>';
  var face = function(fx, fy, sealed){
    var f = '<circle cx="'+fx+'" cy="'+fy+'" r="13" fill="#f1c7a3"/>';
    f += '<path d="M'+(fx-12)+' '+(fy-6)+' Q'+fx+' '+(fy-20)+' '+(fx+12)+' '+(fy-6)+'" fill="#3b2a1e"/>';
    f += '<circle cx="'+(fx-3)+'" cy="'+(fy-2)+'" r="1.6" fill="#2b2b2b"/><circle cx="'+(fx+5)+'" cy="'+(fy-2)+'" r="1.6" fill="#2b2b2b"/>';
    f += sealed ? '<ellipse cx="'+(fx-11)+'" cy="'+(fy+4)+'" rx="3" ry="4" fill="#c46a5a"/>' : '<ellipse cx="'+(fx+2)+'" cy="'+(fy+6)+'" rx="2.5" ry="2" fill="#8a4b3a"/>';
    return f;
  };
  if(stage === 3){
    s += face(212, 36, false);
    s += '<path d="M218 22 q8 -8 16 -4 M220 28 q8 -6 14 -2" stroke="#9fb3bb" stroke-width="1.5" fill="none"/>';
    s += '<text x="206" y="14" font-size="6.5" fill="#1f3b36" text-anchor="middle">breathe out, away</text>';
  }
  if(stage >= 4) s += face(206, 62, true);
  if(stage >= 5) for(var i=0;i<5;i++){ s += '<circle cx="'+(96+i*16)+'" cy="61" r="3" fill="#ffffff" stroke="#9fb3bb"/>'; }
  if(stage >= 6) s += '<path d="M100 82 L170 82 M164 78 L170 82 L164 86" stroke="#1f3b36" stroke-width="1.5" fill="none"/><text x="135" y="94" font-size="6.5" fill="#1f3b36" text-anchor="middle">medicine travels in with the slow breath</text>';
  var caption = stage === 1 && inSpacer ? "In the spacer. Now shake them together." : captions[Math.min(stage, 6)];
  s += '<text x="120" y="116" font-size="8.5" font-weight="700" fill="#1f3b36" text-anchor="middle">'+caption+'</text>';
  return s + '</svg>';
};

DRAW.peakMeter = function(a){
  // Close-up of a peak flow meter (simplified). The red marker slides along the scale from x 52 to 212.
  var X0 = 52, W = 160, x = function(p){ return X0 + W * Math.max(0, Math.min(100, p)) / 100; };
  var s = '<svg viewBox="0 0 240 110" aria-hidden="true"><rect width="240" height="110" rx="12" fill="#eef6f3"/>';
  s += '<text x="120" y="14" font-size="8.5" font-weight="800" fill="#1f3b36" text-anchor="middle">'+(a.unit === "pct" ? "Peak flow meter (drawing)" : "Training peak flow meter")+'</text>';
  s += '<rect x="40" y="38" width="184" height="30" rx="12" fill="#ffffff" stroke="#9fb3bb" stroke-width="2"/>';
  s += '<rect x="6" y="44" width="38" height="18" rx="6" fill="#7fc7e8" stroke="#5fb8e0" stroke-width="1.5"/>';
  s += '<text x="25" y="76" font-size="6.5" fill="#4d6b64" text-anchor="middle">mouthpiece</text>';
  s += '<line x1="'+X0+'" y1="53" x2="'+(X0+W)+'" y2="53" stroke="#c3d4cd" stroke-width="3" stroke-linecap="round"/>';
  for(var i=0;i<=10;i++){
    var tx = X0 + W*i/10, big = i % 5 === 0;
    s += '<line x1="'+tx+'" y1="'+(big ? 44 : 47)+'" x2="'+tx+'" y2="'+(big ? 62 : 59)+'" stroke="#9fb3bb" stroke-width="1"/>';
  }
  s += '<text x="'+X0+'" y="32" font-size="6.5" fill="#4d6b64" text-anchor="middle">zero</text>';
  (a.tries || []).forEach(function(r, i){
    s += '<path d="M'+x(r).toFixed(1)+' 70 l-3.5 6 l7 0 Z" fill="#9fb3bb"/>';
    s += '<text x="'+x(r).toFixed(1)+'" y="84" font-size="6" fill="#4d6b64" text-anchor="middle">'+(i+1)+'</text>';
  });
  s += '<rect class="pfmarker" x="'+(x(a.marker)-3).toFixed(1)+'" y="40" width="6" height="26" rx="2" fill="#e85f41"/>';
  s += '<text x="120" y="102" font-size="6.5" fill="#4d6b64" text-anchor="middle">'+(a.unit === "pct" ? "Scale simplified: shown as a share of Noah’s personal best" : "Practice points only — not a real measurement")+'</text>';
  return s + '</svg>';
};

DRAW.peakTries = function(a){
  // Three practice tries from the training meter, with the highest one marked.
  var tries = a.tries || [], best = tries.length ? Math.max.apply(null, tries) : 0, bestI = tries.indexOf(best);
  var s = '<svg viewBox="0 0 240 100" aria-hidden="true"><rect width="240" height="100" rx="10" fill="#f7fbfa"/>';
  s += '<text x="120" y="13" font-size="8.5" font-weight="800" fill="#1f3b36" text-anchor="middle">Three practice tries (training meter)</text>';
  tries.forEach(function(r, i){
    var y = 24 + i*20, w = 140 * Math.max(0, Math.min(100, r)) / 100, top = i === bestI;
    s += '<text x="10" y="'+(y+9.5)+'" font-size="7.5" font-weight="800" fill="#1f3b36">Try '+(i+1)+'</text>';
    s += '<rect x="42" y="'+y+'" width="'+w.toFixed(1)+'" height="13" rx="4" fill="'+(top ? '#1fa38a' : '#b9c8cf')+'"/>';
    s += '<text x="'+(46+w).toFixed(1)+'" y="'+(y+9.5)+'" font-size="7.5" font-weight="800" fill="#1f3b36">'+r+(top ? ' ★ highest' : '')+'</text>';
  });
  s += '<text x="120" y="94" font-size="6.5" fill="#4d6b64" text-anchor="middle">Practice points only — not a real measurement</text>';
  return s + '</svg>';
};

DRAW.reflexChart = function(a){
  var tried = (a.heard || []).map(function(x){ return x.id; });
  var s = '<svg viewBox="0 0 220 120" aria-hidden="true"><rect width="220" height="120" rx="10" fill="#f7fbfa"/>';
  s += '<text x="110" y="14" font-size="9" font-weight="800" fill="#1f3b36" text-anchor="middle">Reflex check</text>';
  [['knee','Knee',28],['elbow','Elbow',58],['ankle','Ankle',88]].forEach(function(r){
    var on = tried.indexOf(r[0]) !== -1;
    s += '<text x="20" y="'+(r[2]+4)+'" font-size="9" fill="#1f3b36">'+r[1]+'</text>';
    s += '<rect x="70" y="'+(r[2]-8)+'" width="130" height="16" rx="8" fill="'+(on ? '#cdeee5' : '#eef2f4')+'"/>';
    s += '<text x="135" y="'+(r[2]+4)+'" font-size="8" fill="#1f3b36" text-anchor="middle">'+(on ? '✓ quick, automatic response' : 'not tested yet')+'</text>';
  });
  return s + '</svg>';
};

DRAW.brainMap = function(){
  var s = '<svg viewBox="0 0 220 130" aria-hidden="true"><rect width="220" height="130" rx="12" fill="#f7fbfa"/>';
  s += '<path d="M40 70 Q36 24 96 18 Q160 14 176 52 Q186 82 150 92 L70 94 Q42 92 40 70 Z" fill="#f2b8c6"/>';
  s += '<text x="105" y="56" font-size="10" font-weight="800" fill="#1f3b36" text-anchor="middle">cerebrum</text>';
  s += '<ellipse cx="148" cy="100" rx="22" ry="13" fill="#e8909f"/>';
  s += '<text x="148" y="103" font-size="8" font-weight="800" fill="#1f3b36" text-anchor="middle">cerebellum</text>';
  s += '<rect x="108" y="92" width="16" height="30" rx="7" fill="#d47a8a"/>';
  s += '<text x="92" y="118" font-size="8" font-weight="800" fill="#1f3b36" text-anchor="end">brain stem</text>';
  return s + '</svg>';
};

DRAW.eegHead = function(){
  var s = '<svg viewBox="0 0 160 150" aria-hidden="true"><rect width="160" height="150" rx="12" fill="#eef6f3"/>';
  s += '<ellipse cx="80" cy="80" rx="58" ry="62" fill="#c98e5f"/>';
  s += '<path d="M24 70 Q30 14 80 14 Q130 14 136 70 Q120 40 80 40 Q40 40 24 70 Z" fill="#2a1a12"/>';
  s += '<circle cx="62" cy="88" r="4" fill="#2b2b2b"/><circle cx="98" cy="88" r="4" fill="#2b2b2b"/>';
  s += '<path d="M66 112 Q80 120 94 112" stroke="#8a4b3a" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  s += '<text x="80" y="146" font-size="8" fill="#1f3b36" text-anchor="middle" font-weight="700">EEG sensor spots (simplified)</text>';
  return s + '</svg>';
};

DRAW.eegWave = function(a){
  var s = '<svg viewBox="0 0 160 50" aria-hidden="true"><rect width="160" height="50" rx="8" fill="#f7fbfa"/>';
  var d = 'M6 25';
  for(var x=6;x<154;x+=6){
    var burst = a.burst && x > 60 && x < 110;
    var y = 25 + (burst ? ((x/6)%2 ? -16 : 16) : ((x/6)%2 ? -4 : 4));
    d += ' L'+x+' '+y;
  }
  s += '<path d="'+d+'" stroke="#4a6fa5" stroke-width="1.6" fill="none"/>';
  return s + '</svg>';
};

