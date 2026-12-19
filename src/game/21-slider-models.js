// ---------- Slider models ----------
var MODELS = {};
MODELS.elbow = function(v){
  var a = -(v/100) * 125;
  var bulge = 7 + (v/100) * 11;
  var tri = 8 - (v/100) * 3;
  var bOn = v > 15;
  var s = '<svg viewBox="0 0 260 190" aria-hidden="true"><rect width="260" height="190" rx="12" fill="#f7fbfa"/>';
  s += '<rect x="20" y="100" width="130" height="26" rx="13" fill="#f3c9a0"/>';
  s += '<line x1="28" y1="113" x2="146" y2="113" stroke="#fff8f0" stroke-width="5" stroke-linecap="round"/>';
  s += '<ellipse cx="88" cy="'+(100 - bulge*0.4)+'" rx="44" ry="'+bulge+'" fill="'+(bOn ? '#e85f41' : '#f2a08f')+'"/>';
  s += '<ellipse cx="88" cy="130" rx="46" ry="'+tri+'" fill="'+(bOn ? '#f2a08f' : '#e8775c')+'"/>';
  s += '<g transform="rotate('+a+' 150 113)">';
  s += '<rect x="140" y="102" width="100" height="22" rx="11" fill="#f3c9a0"/>';
  s += '<line x1="152" y1="113" x2="236" y2="113" stroke="#fff8f0" stroke-width="4" stroke-linecap="round"/>';
  s += '<line x1="128" y1="'+(100 - bulge*0.4)+'" x2="168" y2="104" stroke="#b46a4a" stroke-width="2"/>';
  s += '<circle cx="244" cy="113" r="11" fill="#f3c9a0"/>';
  s += '</g>';
  s += '<circle cx="150" cy="113" r="9" fill="#ffffff" stroke="#4d6b64" stroke-width="1.5"/>';
  s += '<text x="88" y="'+(88 - bulge)+'" font-size="9" font-weight="800" fill="#1f3b36" text-anchor="middle">biceps: '+(bOn ? 'pulling' : 'relaxed')+'</text>';
  s += '<text x="88" y="155" font-size="9" font-weight="800" fill="#1f3b36" text-anchor="middle">triceps: '+(bOn ? 'relaxed, stretching' : 'pulls to straighten')+'</text>';
  s += '<text x="150" y="140" font-size="8" fill="#4d6b64" text-anchor="middle">elbow (hinge joint)</text>';
  s += '<text x="40" y="180" font-size="7.5" fill="#4d6b64">white lines = bones · thin line = tendon</text>';
  return s + '</svg>';
};

MODELS.heartRate = function(v){
  var lvl = v <= 33 ? 0 : v <= 66 ? 1 : 2;
  var who = ["🧍 resting", "🚶 walking", "🏃 running"][lvl];
  var beat = [0.78, 0.55, 0.38][lvl];
  var breath = [3.2, 2.2, 1.3][lvl];
  var s = '<svg viewBox="0 0 260 150" aria-hidden="true"><rect width="260" height="150" rx="12" fill="#f7fbfa"/>';
  s += '<text x="130" y="20" font-size="12" font-weight="800" fill="#1f3b36" text-anchor="middle">'+who+'</text>';
  s += '<g class="beating" style="animation-duration:'+beat+'s"><path d="M70 120 C40 98 30 78 44 66 C54 58 66 62 70 72 C74 62 86 58 96 66 C110 78 100 98 70 120 Z" fill="#e85f41"/></g>';
  s += '<text x="70" y="140" font-size="8" fill="#4d6b64" text-anchor="middle">heart</text>';
  s += '<g class="breathing" style="animation-duration:'+breath+'s"><ellipse cx="178" cy="88" rx="16" ry="28" fill="#f2a08f"/><ellipse cx="212" cy="88" rx="16" ry="28" fill="#f2a08f"/></g>';
  s += '<text x="195" y="140" font-size="8" fill="#4d6b64" text-anchor="middle">lungs</text>';
  if(lvl > 0) s += '<text x="130" y="88" font-size="16" text-anchor="middle">'+(lvl === 2 ? '💪💨' : '💪')+'</text>';
  return s + '</svg>';
};

