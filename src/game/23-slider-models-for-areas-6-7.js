// ---------- Slider models for areas 6–7 ----------
MODELS.pupil = function(v){
  var r = 22 - (v/100) * 15;
  var s = '<svg viewBox="0 0 240 130" aria-hidden="true"><rect width="240" height="130" rx="12" fill="'+(v > 66 ? '#fff4c2' : v > 33 ? '#e9eef0' : '#3a4a52')+'"/>';
  s += '<text x="40" y="30" font-size="18">'+(v > 66 ? '☀️' : v > 33 ? '💡' : '🌙')+'</text>';
  s += '<path d="M60 66 Q140 6 220 66 Q140 126 60 66 Z" fill="#ffffff" stroke="#8a4b3a" stroke-width="2"/>';
  s += '<circle cx="140" cy="66" r="34" fill="#4f8fbf"/>';
  s += '<circle cx="140" cy="66" r="'+r.toFixed(1)+'" fill="#111"/>';
  s += '<circle cx="130" cy="56" r="4" fill="#fff" opacity=".8"/>';
  s += '<text x="140" y="122" font-size="9" font-weight="800" fill="'+(v > 33 ? '#1f3b36' : '#eef6f3')+'" text-anchor="middle">black circle = pupil · coloured ring = iris</text>';
  return s + '</svg>';
};

MODELS.breathing = function(v){
  var inhale = v/100;
  var lungRy = 30 + inhale*10, lungRx = 22 + inhale*5;
  var diaY = 112 - inhale*14;
  var s = '<svg viewBox="0 0 240 160" aria-hidden="true"><rect width="240" height="160" rx="12" fill="#f7fbfa"/>';
  s += '<rect x="114" y="14" width="12" height="34" rx="5" fill="#d6dfe3"/>';
  s += '<path d="M120 48 L92 62 M120 48 L148 62" stroke="#d6dfe3" stroke-width="6" stroke-linecap="round"/>';
  s += '<ellipse cx="88" cy="'+(diaY-lungRy+2)+'" rx="'+lungRx.toFixed(1)+'" ry="'+lungRy.toFixed(1)+'" fill="#f2a08f"/>';
  s += '<ellipse cx="152" cy="'+(diaY-lungRy+2)+'" rx="'+lungRx.toFixed(1)+'" ry="'+lungRy.toFixed(1)+'" fill="#f2a08f"/>';
  s += '<path d="M50 '+(diaY+10)+' Q120 '+(diaY-18+inhale*16)+' 190 '+(diaY+10)+'" stroke="#c0392b" stroke-width="6" fill="none" stroke-linecap="round"/>';
  s += '<text x="200" y="'+(diaY+4)+'" font-size="8" font-weight="800" fill="#1f3b36">diaphragm</text>';
  s += '<text x="120" y="152" font-size="9" font-weight="800" fill="#1f3b36" text-anchor="middle">'+(inhale > 0.5 ? 'air rushing in ⬇' : 'air flowing out ⬆')+'</text>';
  return s + '</svg>';
};

MODELS.airway = function(v){
  var tight = v/100;
  var open = 26 - tight*16;
  var s = '<svg viewBox="0 0 240 140" aria-hidden="true"><rect width="240" height="140" rx="12" fill="#f7fbfa"/>';
  s += '<text x="120" y="16" font-size="9" font-weight="800" fill="#1f3b36" text-anchor="middle">Inside one airway (cross-section, simplified)</text>';
  s += '<circle cx="120" cy="74" r="46" fill="#e8775c"/>';
  s += '<circle cx="120" cy="74" r="'+(38 - tight*6).toFixed(1)+'" fill="#f6b1a0"/>';
  if(tight > 0.3) s += '<circle cx="120" cy="74" r="'+(open+5).toFixed(1)+'" fill="#f3e8a0"/>';
  s += '<circle cx="120" cy="74" r="'+open.toFixed(1)+'" fill="#ffffff"/>';
  s += '<text x="120" y="78" font-size="8" fill="#1f3b36" text-anchor="middle">air</text>';
  s += '<text x="234" y="40" font-size="8" fill="#1f3b36" text-anchor="end">muscle band</text>';
  s += '<text x="234" y="112" font-size="8" fill="#1f3b36" text-anchor="end">'+(tight > 0.3 ? 'swelling + mucus' : 'smooth lining')+'</text>';
  return s + '</svg>';
};

