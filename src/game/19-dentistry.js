// ---------------------------------------------------------------- Dentistry: inside a tooth, plaque, brushing, habits
var TEETH_SRC = 'kidshealth.org/en/kids/teeth.html, kidshealth.org/en/kids/teeth-care.html, kidshealth.org/en/kids/cavity.html, nidcr.nih.gov/health-info/fluoride';
function teethCase(){ var t = lifeTask, n = t ? t.name : null;
  if(n === "Amara") return {end: "Amara's a brushing pro now: outsides, insides, chewing surfaces and tongue, twice a day."};
  if(n === "Tomás") return {end: "Tomás has a plan to keep his teeth strong: brushing twice a day with fluoride toothpaste, and fewer sugary snacks."};
  return {end: "Brush twice a day for 2 minutes with fluoride toothpaste, floss once a day, and keep going to dentist checkups."}; }
function openTeeth(){ var at = ACTPROG[actKey("teeth")] || 1; [null, teeth1, teeth2, teeth3, teeth4][at](); }
function toothSvg(lit){
  var L = function(id, d, col){ return '<path class="tl" data-l="' + id + '" d="' + d + '" fill="' + col + '" stroke="#26445a" stroke-width="2.5" tabindex="0" role="button" aria-label="' + id + '" style="cursor:pointer;opacity:' + (lit[id] ? 1 : 0.75) + '"/>'; };
  return '<svg viewBox="0 0 160 190" width="200" role="img" aria-label="A tooth cut in half: tap each layer">' +
    '<rect y="112" width="160" height="78" fill="#f7c6c6"/><text x="150" y="182" text-anchor="end" font-size="10" fill="#8a4a4a">gum and jawbone</text>' +
    L("root", "M46 110 L56 176 Q62 184 70 176 L78 128 L82 128 L90 176 Q98 184 104 176 L114 110 Z", "#fff1d6") +
    L("enamel", "M30 40 Q30 10 80 12 Q130 10 130 40 L122 110 L38 110 Z", "#ffffff") +
    L("dentin", "M42 46 Q44 26 80 26 Q116 26 118 46 L110 108 L50 108 Z", "#fde7b0") +
    L("pulp", "M64 56 Q80 44 96 56 L92 104 L68 104 Z", "#ff8a95") + '</svg>';
}
var LAYERS = {enamel: "Enamel: the hard, shiny outside layer. The hardest stuff in your whole body!", dentin: "Dentin: the layer just under the enamel. It's hard too, but not as hard.",
  pulp: "Pulp: in the middle, with nerves and blood vessels.", root: "Root: holds the tooth in the jawbone, under the gum."};
function teeth1(){
  ACTPROG[actKey("teeth")] = 1;
  var lit = {};
  function render(msg){
    showCard(actHead("teeth", "tooth care", 1, 4) + '<p><b>Show: what\'s inside a tooth.</b> Tap each layer.</p><p style="text-align:center" id="tPic">' + toothSvg(lit) + '</p>' +
      '<p id="t1Note" role="status" style="color:#26445a;min-height:40px">' + (msg || "Four layers to find.") + '</p>' +
      '<p style="display:flex;flex-wrap:wrap;gap:6px">' + Object.keys(LAYERS).map(function(k){ return '<button class="btn" data-k="' + k + '">' + (lit[k] ? "&#10003; " : "") + k.charAt(0).toUpperCase() + k.slice(1) + '</button>'; }).join("") + '</p>' +
      '<button class="btn stepbtn" id="t1Next"' + (Object.keys(lit).length === 4 ? "" : " disabled") + '>Next: how cavities happen &#9654;</button>' + backBtn("tBack") + actFoot(TEETH_SRC));
    var c = el.card;
    function hit(k){ lit[k] = true; render(LAYERS[k]); var nb = el.card.querySelector(Object.keys(lit).length === 4 ? "#t1Next" : '[data-k="' + k + '"]'); if(nb) nb.focus(); }
    c.querySelectorAll(".tl").forEach(function(p){ p.addEventListener("pointerup", function(){ hit(p.getAttribute("data-l")); }); p.addEventListener("keydown", function(e){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); hit(p.getAttribute("data-l")); } }); });
    c.querySelectorAll("[data-k]").forEach(function(b){ bindBtn(b, function(){ hit(b.getAttribute("data-k")); }); });
    bindBtn(c.querySelector("#tBack"), hideCard); bindBtn(c.querySelector("#t1Next"), teeth2);
  }
  render();
}
function teeth2(){
  ACTPROG[actKey("teeth")] = 2;
  var steps = [["&#129440;", "Plaque", "A sticky layer of germs on your teeth."], ["&#127852;", "+ sugar", "The germs use sugar from food and drinks…"], ["&#129514;", "= acid", "…to make acid."], ["&#128371;", "= cavity", "Acid can make a hole in the tooth: a cavity. Once there's a hole, a dentist fills it."]];
  var shown = 1;
  function render(){
    showCard(actHead("teeth", "tooth care", 2, 4) + '<p><b>Show: how a cavity happens.</b></p><p style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap">' +
      steps.slice(0, shown).map(function(s){ return '<span style="background:#f1fbf6;border-radius:14px;padding:8px;min-width:70px;text-align:center;font:800 14px system-ui"><span style="font-size:30px">' + s[0] + '</span><br>' + s[1] + '</span>'; }).join("") + '</p>' +
      '<p role="status" style="color:#26445a">' + steps[shown - 1][2] + '</p>' +
      (shown < 4 ? '<button class="btn stepbtn" id="t2More">What happens next? &#9654;</button>' : '<p>Brushing removes plaque, and fluoride helps make enamel stronger. Fewer sugary snacks break the chain too.</p><button class="btn stepbtn" id="t2Next">Next: brushing practice &#9654;</button>') + backBtn("tBack") + actFoot(TEETH_SRC));
    var c = el.card;
    if(shown < 4) bindBtn(c.querySelector("#t2More"), function(){ shown++; render(); var b = el.card.querySelector("#t2More") || el.card.querySelector("#t2Next"); if(b) b.focus(); });
    else bindBtn(c.querySelector("#t2Next"), teeth3);
    bindBtn(c.querySelector("#tBack"), hideCard);
  }
  render();
}
var BRUSH_ZONES = [{x: 50, y: 13, label: "top front teeth", say: "Top front teeth: brush the outsides and the insides."}, {x: 85, y: 40, label: "top back teeth", say: "Top back teeth: scrub the chewing surfaces too."},
  {x: 15, y: 61, label: "bottom back teeth", say: "Bottom back teeth: outsides, insides and chewing surfaces."}, {x: 50, y: 88, label: "bottom front teeth", say: "Bottom front teeth: don't forget the insides, behind them."},
  {x: 50, y: 52, label: "tongue", say: "And a gentle brush of the tongue, too."}];
function teeth3(){
  ACTPROG[actKey("teeth")] = 3;
  var dirt = BRUSH_ZONES.map(function(){ return 1; });
  showCard(actHead("teeth", "tooth care", 3, 4) + '<p><b>Practise: brush every part of the mouth.</b> Rub or tap each yellow, plaquey spot until it\'s clean (or use the buttons).</p>' +
    '<div id="mouth" style="position:relative;width:240px;height:240px;margin:0 auto;border-radius:50%;background:#ffb3b8;touch-action:none;box-shadow:inset 0 0 0 10px #ff8a95">' +
    '<div style="position:absolute;left:30%;top:36%;width:40%;height:30%;border-radius:50%;background:#ff7a8a"></div>' +
    BRUSH_ZONES.map(function(z, i){ return '<div class="bz" data-i="' + i + '" style="position:absolute;left:' + (z.x - 13) + '%;top:' + (z.y - 11) + '%;width:26%;height:22%;border-radius:40%;background:#ffffff;box-shadow:0 0 0 3px #26445a inset"><div class="pl" style="position:absolute;inset:3px;border-radius:40%;background:rgba(214,170,40,.95)"></div></div>'; }).join("") + '</div>' +
    '<p style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:8px">' + BRUSH_ZONES.map(function(z, i){ return '<button class="btn" data-b="' + i + '">Brush ' + z.label + '</button>'; }).join("") + '</p>' +
    '<p id="t3Note" role="status" style="color:#585858">Outsides, insides, chewing surfaces and the tongue.</p>' +
    '<button class="btn stepbtn" id="t3Next" disabled>Next: healthy habits &#9654;</button>' + backBtn("tBack") + actFoot(TEETH_SRC));
  var c = el.card, mouth = c.querySelector("#mouth"), last = -1;
  function scrub(i, amt){ if(dirt[i] <= 0) return; dirt[i] = Math.max(0, dirt[i] - amt);
    var pl = c.querySelectorAll(".bz")[i].querySelector(".pl"); pl.style.opacity = dirt[i].toFixed(2);
    if(dirt[i] <= 0){ c.querySelector("#t3Note").textContent = BRUSH_ZONES[i].say; c.querySelector("#t3Note").style.color = "#007800"; var b = c.querySelector('[data-b="' + i + '"]'); b.disabled = true; b.textContent = "✓ " + BRUSH_ZONES[i].label; AUDIO.sfx("pop");
      if(dirt.every(function(d){ return d <= 0; })){ c.querySelector("#t3Note").textContent = "Every surface brushed: outsides, insides, chewing surfaces and tongue! Brush twice a day for 2 minutes."; c.querySelector("#t3Next").disabled = false; c.querySelector("#t3Next").focus(); } } }
  function zoneAt(e){ var r = mouth.getBoundingClientRect(), x = (e.clientX - r.left)/r.width*100, y = (e.clientY - r.top)/r.height*100, hit = -1;
    BRUSH_ZONES.forEach(function(z, i){ if(Math.abs(x - z.x) < 14 && Math.abs(y - z.y) < 12) hit = i; }); return hit; }
  mouth.addEventListener("pointerdown", function(e){ var i = zoneAt(e); if(i >= 0) scrub(i, 0.34); last = i; try{ mouth.setPointerCapture(e.pointerId); }catch(er){} });
  mouth.addEventListener("pointermove", function(e){ if(!e.buttons && e.pointerType === "mouse") return; var i = zoneAt(e); if(i >= 0) scrub(i, 0.07); });
  c.querySelectorAll("[data-b]").forEach(function(b){ bindBtn(b, function(){ scrub(+b.getAttribute("data-b"), 0.34); }); });
  bindBtn(c.querySelector("#tBack"), hideCard); bindBtn(c.querySelector("#t3Next"), teeth4);
}
var HABITS = [{label: "Drinking water between meals", bin: "protect", why: "Water doesn't feed plaque germs."},
  {label: "Brushing twice a day with fluoride toothpaste", bin: "protect", why: "Brushing removes plaque, and fluoride strengthens enamel."},
  {label: "Sipping sugary drinks all day", bin: "feed", why: "Every sip feeds the plaque germs again."},
  {label: "Nibbling sweets all afternoon", bin: "feed", why: "Lots of sugar, lots of times, gives plaque germs plenty to work with."}];
function teeth4(){
  ACTPROG[actKey("teeth")] = 4;
  var done = {};
  function render(msg, ok){
    var all = Object.keys(done).length === HABITS.length;
    showCard(actHead("teeth", "tooth care", 4, 4) + '<p><b>Use it: sort each habit.</b> Does it help protect teeth, or give plaque germs more sugar?</p>' +
      HABITS.map(function(h, i){ return '<div style="background:#f6fbff;border-radius:14px;padding:8px;margin:6px 0"><b>' + (done[i] ? "&#10003; " : "") + h.label + '</b>' + (done[i] ? '<br><span style="color:#007800">' + h.why + '</span>' :
        '<br><button class="btn" data-h="' + i + '" data-bin="protect">&#128737;&#65039; Protects teeth</button> <button class="btn" data-h="' + i + '" data-bin="feed">&#127852; Feeds plaque germs</button>') + '</div>'; }).join("") +
      '<p id="t4Note" role="status" style="color:' + (ok === false ? "#a05a00" : "#585858") + '">' + (msg || "") + '</p>' +
      '<button class="btn stepbtn" id="t4Done"' + (all ? "" : " disabled") + '>Finish &#9654;</button>' + backBtn("tBack") + actFoot(TEETH_SRC));
    var c = el.card;
    c.querySelectorAll("[data-h]").forEach(function(b){ bindBtn(b, function(){ var i = +b.getAttribute("data-h"), h = HABITS[i];
      if(b.getAttribute("data-bin") === h.bin){ done[i] = true; render("Right! " + h.why, true); var nb = el.card.querySelector("[data-h]") || el.card.querySelector("#t4Done"); if(nb) nb.focus(); }
      else { render("Think again: " + h.why, false); var rb = el.card.querySelector('[data-h="' + i + '"]'); if(rb) rb.focus(); } }); });
    bindBtn(c.querySelector("#tBack"), hideCard);
    bindBtn(c.querySelector("#t4Done"), function(){ actDone("teeth", '<h2>Tooth care done! &#129463;</h2><p>You found every layer of a tooth, followed plaque + sugar → acid → cavity, brushed every surface and sorted the habits.</p><p><b>Dr. Lena:</b> ' + teethCase().end + '</p>'); });
  }
  render();
}

// ==================== v18: a lesson played inside the room (LD NESv21, Claude Code) ====================
// "Listening to Zoe's heart" (cardio-2) is staged in Cardiology: Zoe sits on the bed as a cartoon character, Dr. Ada
// stands beside her, the camera moves in, the examine steps are done on Zoe herself, and the lesson's words sit in a
// sheet beside (landscape) or below (portrait) the picture. The words, steps, order, answers and sources are the
// game's own, unchanged. While a staged lesson is open the hospital's day is paused and anyone else in that room is
// hidden; everything is put back when the lesson closes. Lessons without `stage` still use the full panel.
var STAGE = (function(){
  var on = false, k = 0, t = 0, S = null, zoe = null, layer = null, bubble = null, bubbleT = 0, spots = [], tool = null, kind = "group", linger = 0, adaSave = null, docBack = null;
  var shotP = new T.Vector3(), shotL = new T.Vector3(), curP = new T.Vector3(), curL = new T.Vector3(), v = new T.Vector3(), off = {x: 0, y: 0}, sheet = null, sheetAt = 0;
  var A = {hop: 0, wig: 0, wave: 0, nod: 0, lookAda: 0, nodA: 0, tiltA: 0, pointA: 0, clapA: 0, reach: 0, cheerP: 0};
  function wpos(obj, x, y, z){ obj.updateWorldMatrix(true, false); return obj.localToWorld(new T.Vector3(x, y, z)); }
  var DOC = {f: 0.45, s: 0.7}, ME = {f: -0.1, s: 0.95}, docG = null;   // v23: where the doctor and the player stand (bed forward, toward the camera side), so both are in the picture
  function anchorFor(label){                           // where on the patient a named spot is (the case's own label words)
    var d = zoe.dims, r = d.headR, n = S.near, t = String(label).toLowerCase(), legLen = d.hipY - 0.05;
    var arm = n > 0 ? zoe.armR : zoe.armL, leg = n > 0 ? zoe.legR : zoe.legL;
    var H = function(x, y, z){ return function(){ return wpos(zoe.head, x, y, z); }; }, B = function(x, y, z){ return function(){ return wpos(zoe.body, x, y, z); }; };
    var A = function(y, z){ return function(){ return wpos(arm, n*0.02, y, z); }; }, G = function(y, z){ return function(){ return wpos(leg, 0, y, z); }; };
    // v23: the patient faces +z, so THEIR right side is -x (appendix: lower right; pneumonia: lower left / upper right)
    if(/top of the head/.test(t)) return H(0, r*0.92, 0.06);
    if(/forehead/.test(t)) return H(0, r*0.5, r*0.84);
    if(/eyes/.test(t)) return H(0, /nose/.test(t) ? -0.02 : r*0.12, r*0.95);
    if(/\bears?\b/.test(t)) return H(n*r*1.02, -0.02, 0);
    if(/lips|mouth/.test(t)) return H(0, -r*0.42, r*0.88);
    if(/under the jaw/.test(t)) return H(0, -r*0.92, r*0.5);
    if(/chin/.test(t)) return H(0, -r*0.72, r*0.72);
    if(/back of the neck/.test(t)) return B(n*0.06, d.shoulderY + 0.06, -0.05);   // v24: cover-every-spot labels (Lucy, Tess)
    if(/throat|neck/.test(t)) return B(0, d.shoulderY + 0.05, 0.075);
    if(/face/.test(t)) return H(n*r*0.4, -r*0.18, r*0.88);
    if(/head/.test(t)) return H(0, 0.03, r*0.9);
    if(/armpit/.test(t)) return B((/left/.test(t) ? 1 : /right/.test(t) ? -1 : n)*d.w*0.92, d.shoulderY - 0.13, 0.03);
    if(/shoulder/.test(t)) return B(n*d.w*0.95, d.shoulderY - 0.03, d.w*0.35);
    if(/upper right side of the chest/.test(t)) return B(-d.w*0.55, d.shoulderY - 0.13, d.w*1.0);
    if(/lower left side of the chest/.test(t)) return B(d.w*0.55, d.shoulderY - 0.3, d.w*1.05);
    if(/ribs/.test(t)) return B(n*d.w*1.02, d.hipY + 0.28, -0.02);
    if(/chest/.test(t)) return B(0, d.shoulderY - 0.16, d.w*1.05);
    if(/lower right side of the belly/.test(t)) return B(-d.w*0.55, d.hipY + 0.08, d.w*1.06);
    if(/lower tummy/.test(t)) return B(0, d.hipY + 0.03, d.w*1.08);
    if(/tummy|belly/.test(t)) return B(0, d.hipY + 0.1, d.w*1.08);
    if(/upper arm/.test(t)) return A(-0.14, 0.06);
    if(/elbow/.test(t)) return A(-d.armLen*0.48, -0.03);
    if(/forearm/.test(t)) return A(-d.armLen*0.72, 0.035);   // v25: Milo's sore arm, between the elbow and the wrist
    if(/wrist/.test(t)) return A(-(d.armLen - 0.08), 0.03);
    if(/finger/.test(t)) return A(-(d.armLen + 0.06), 0.05);   // v25: Dev's pulse oximeter
    if(/hand/.test(t)) return A(-(d.armLen + 0.01), 0.04);
    if(/\barms?\b/.test(t)) return A(-d.armLen*0.32, 0.06);
    if(/below the kneecap/.test(t)) return G(-(legLen*0.5 + 0.07), 0.075);
    if(/knee/.test(t)) return G(-legLen*0.48, 0.08);
    if(/ankle/.test(t)) return G(-(legLen - 0.13), 0.07);
    if(/foot|feet/.test(t)) return G(-(d.hipY - 0.12), 0.1);
    if(/\blegs?\b/.test(t)) return G(-legLen*0.25, 0.08);
    return null;
  }
  function buildActor(c){
    var lk = c.look || {}, p = buildPerson({shirt: lk.shirt || "#9bd6c9", pants: lk.shorts || "#4a6fa5", skin: lk.skin || "#f3c9a0", hair: lk.hair || "#6b4226",
      style: ({puffs: "puffs", long: "long", curly: "curly"})[lk.hairStyle] || "short", shoes: lk.shoes || "#e85f41", child: true, shorts: true, sticker: true});
    p.caseId = c.id; p.group.userData.keep = true; scene.add(p.group); return p;
  }
  function flash(){ var f = document.getElementById("fade"); if(!f || REDUCED) return; f.style.transition = "none"; f.style.opacity = "1"; void f.offsetWidth; f.style.transition = ""; f.style.opacity = "0"; }
  function begin(L, layerEl){
    if(on) end();                                      // Vibe (LD NESv39): a lesson opened over a room lesson puts the first room back first
    var sp = LIFE.stageSpot(L.def.dept); if(!sp) return false;
    var f = {x: Math.sin(sp.bed.yaw), z: Math.cos(sp.bed.yaw)}, sx = f.z, sz = -f.x;
    if(((sp.rect.x1 + sp.rect.x2)/2 - sp.bed.x)*sx + ((sp.rect.z1 + sp.rect.z2)/2 - sp.bed.z)*sz < 0){ sx = -sx; sz = -sz; }   // the camera's side: toward the middle of the room
    S = {L: L, sp: sp, f: f, s: {x: sx, z: sz}};
    S.near = (Math.cos(sp.bed.yaw)*sx - Math.sin(sp.bed.yaw)*sz) > 0 ? 1 : -1;      // which of the patient's arms is nearer the camera
    layer = layerEl; layer.innerHTML = ""; spots = []; tool = null; bubble = null; kind = "group"; linger = 0;
    Object.keys(A).forEach(function(q){ A[q] = 0; });
    if(zoe && zoe.caseId !== L.c.id){ scene.remove(zoe.group); zoe.gone = true; zoe = null; }
    if(!zoe) zoe = buildActor(L.c);
    zoe.group.visible = true; zoe.group.position.set(sp.bed.x, 0, sp.bed.z); zoe.group.rotation.set(0, sp.bed.yaw, 0); sitPerson(zoe, true, sp.seatY);
    zoe.sticker.visible = false; zoe.head.rotation.set(0, 0, 0);
    adaSave = null;
    if(L.def.dept === "cardio"){                       // Dr. Ada is the detailed character: stand her by the bed (put back afterwards)
      var g = roamer.group; adaSave = {x: g.position.x, y: g.position.y, z: g.position.z, ry: g.rotation.y};
      var ax = sp.bed.x + f.x*DOC.f - sx*DOC.s, az = sp.bed.z + f.z*DOC.f - sz*DOC.s;
      g.position.set(ax, 0, az); g.rotation.y = Math.atan2(sp.bed.x - ax, sp.bed.z - az); docG = g;
      ["legL", "legR", "armL", "armR", "head"].forEach(function(q){ roamer[q].rotation.set(0, 0, 0); });
    } else {                                           // v23: every other room's own doctor
      var dx = sp.bed.x + f.x*DOC.f - sx*DOC.s, dz = sp.bed.z + f.z*DOC.f - sz*DOC.s;
      docBack = LIFE.stageDoc(L.def.dept, dx, dz, Math.atan2(sp.bed.x - dx, sp.bed.z - dz)); docG = docBack ? docBack.g : null;
    }
    var px = sp.bed.x + f.x*ME.f + sx*ME.s, pz = sp.bed.z + f.z*ME.f + sz*ME.s;
    stopWalk(); LIFE.talkClose();
    playerPos.x = px; playerPos.z = pz; playerYaw = targetYaw = Math.atan2(sp.bed.x - px, sp.bed.z - pz); speedNow = 0; camSnap = true;
    ["legL", "legR", "armL", "armR"].forEach(function(q){ player[q].rotation.set(0, 0, 0); }); player.group.position.y = 0;
    setFloor(sp.floor); LIFE.stageHide(sp.rect, true);
    on = true; t = 0; sheet = null; sheetAt = 0; document.body.classList.add("staged");
    shot(); curP.copy(shotP); curL.copy(shotL); flash();
    return true;
  }
  function end(){
    if(!on) return;
    on = false; document.body.classList.remove("staged"); setGuest(null);
    if(adaSave){ var g = roamer.group; g.position.set(adaSave.x, adaSave.y, adaSave.z); g.rotation.y = adaSave.ry; ["armL", "armR", "head"].forEach(function(q){ roamer[q].rotation.set(0, 0, 0); }); adaSave = null; }
    if(docBack){ docBack(); docBack = null; } docG = null;
    player.armR.rotation.set(0, 0, 0); player.group.position.y = 0;
    LIFE.stageHide(null, false);
    if(layer) layer.innerHTML = ""; spots = []; tool = null; bubble = null;
    linger = (S.L.task || LIFE.stageSpot(S.L.def.dept).busy) ? 0 : 8;       // a practice patient waves goodbye for a moment; a real patient is back in the hospital's day
    if(!linger) zoe.group.visible = false; else A.wave = 3;
    camSnap = true;
  }
  function shot(){
    var W = window.innerWidth, H = window.innerHeight, portrait = W/H < 0.8, f = S.f, s = S.s, b = S.sp.bed;
    var d = kind === "close" ? (portrait ? 2.7 : 2.35) : (portrait ? 4.5 : 3.4), fy = kind === "close" ? 1.12 : 1.04, fo = kind === "close" ? 0.12 : 0.4;
    shotL.set(b.x + f.x*fo, fy, b.z + f.z*fo);
    shotP.set(shotL.x + (f.x*0.975 + s.x*0.22)*d, fy + d*0.2, shotL.z + (f.z*0.975 + s.z*0.22)*d);
  }
  function scr(w){ w.project(camera); return {x: (w.x + 1)/2*window.innerWidth, y: (1 - w.y)/2*window.innerHeight}; }
  function place(){
    spots.forEach(function(sp){ var q = scr(sp.at()); sp.x = q.x; sp.y = q.y; });
    for(var it = 0; it < 6; it++) for(var i = 0; i < spots.length; i++) for(var j = i + 1; j < spots.length; j++){   // v23: close body spots (knee/ankle, tummy/leg) are pushed apart so each is a finger's width
      var a = spots[i], c = spots[j], dx = c.x - a.x, dy = c.y - a.y, dd = Math.hypot(dx, dy) || 0.01, push = (50 - dd)/2;
      if(push > 0){ dx /= dd; dy /= dd; if(dd < 0.02){ dx = 0; dy = 1; } a.x -= dx*push; a.y -= dy*push; c.x += dx*push; c.y += dy*push; }
    }
    spots.forEach(function(sp){ sp.el.style.transform = "translate(" + sp.x.toFixed(1) + "px," + sp.y.toFixed(1) + "px)"; });
    if(tool){ var q2 = scr(tool.at()); tool.el.style.transform = "translate(" + q2.x.toFixed(1) + "px," + q2.y.toFixed(1) + "px)"; }
    if(guest){ var q4 = scr(wpos(guest.g, 0, guest.top + 0.05, 0)), hw = guest.el.offsetWidth/2 + 8, rt = sheet && sheet.width < window.innerWidth*0.7 ? sheet.left : window.innerWidth;   // the name stays on screen even when a close-up cuts the person off
      guest.el.style.transform = "translate(" + Math.max(hw, Math.min(rt - hw, q4.x)).toFixed(1) + "px," + Math.max(guest.el.offsetHeight + 6, q4.y).toFixed(1) + "px) translate(-50%,-100%)"; }
    if(bubble){ var q3 = scr(wpos(zoe.head, 0, zoe.dims.headR + 0.22, 0)), W = window.innerWidth, right = sheet && sheet.width < W*0.7 ? sheet.left : W;
      var bx = Math.max(150, Math.min(right - 150, q3.x)), by = Math.max(bubble.offsetHeight + 14, q3.y);
      bubble.style.transform = "translate(" + bx.toFixed(1) + "px," + by.toFixed(1) + "px) translate(-50%,-100%)"; }
  }
  function animate(dt){
    Object.keys(A).forEach(function(q){ if(A[q] > 0) A[q] = Math.max(0, A[q] - dt); });
    if(bubble && bubbleT > 0 && (bubbleT -= dt) <= 0){ if(bubble.parentNode) bubble.parentNode.removeChild(bubble); bubble = null; }
    if(REDUCED) return;
    var z = zoe, d = z.dims, e = ease(10, dt);
    z.body.scale.y = 1 + Math.sin(t*2.2)*0.012;
    z.legL.rotation.x = -1.4 + Math.sin(t*1.7)*0.1; z.legR.rotation.x = -1.4 + Math.sin(t*1.7 + 2.2)*0.1;      // her legs swing a little as she sits
    z.group.rotation.z = A.wig > 0 ? Math.sin(t*34)*0.05*Math.min(1, A.wig*3) : 0;
    z.group.position.y = (S.sp.seatY - d.hipY + 0.04) + (A.hop > 0 ? Math.abs(Math.sin(A.hop*Math.PI/0.45))*0.07 : 0);
    z.armR.rotation.z += ((A.wave > 0 ? 2.4 + Math.sin(t*10)*0.35 : 0.18) - z.armR.rotation.z)*e; z.armR.rotation.x += ((A.wave > 0 ? 0 : -0.55) - z.armR.rotation.x)*e;
    z.head.rotation.x += ((A.nod > 0 ? Math.sin(t*12)*0.16 : 0) - z.head.rotation.x)*e;
    z.head.rotation.y += ((A.lookAda > 0 ? -S.near*0.55 : S.near*0.22) - z.head.rotation.y)*ease(5, dt);
    if(adaSave && on){ var a = roamer;                 // Dr. Ada nods, tilts her head, points at the model, claps
      a.body.scale.y = 1 + Math.sin(t*2 + 1)*0.01;
      a.head.rotation.x += ((A.nodA > 0 ? Math.sin(t*11)*0.18 : 0) - a.head.rotation.x)*e;
      a.head.rotation.z += ((A.tiltA > 0 ? 0.22 : 0) - a.head.rotation.z)*ease(6, dt);
      var clap = A.clapA > 0 ? Math.abs(Math.sin(t*14)) : 0;
      a.armR.rotation.x += ((A.pointA > 0 ? -1.15 : A.clapA > 0 ? -1.2 : 0) - a.armR.rotation.x)*e; a.armL.rotation.x += ((A.clapA > 0 ? -1.2 : 0) - a.armL.rotation.x)*e;
      a.armR.rotation.z += ((A.clapA > 0 ? -0.35 - clap*0.25 : 0) - a.armR.rotation.z)*e; a.armL.rotation.z += ((A.clapA > 0 ? 0.35 + clap*0.25 : 0) - a.armL.rotation.z)*e; }
    var w = on ? guest || docBack : null;              // v24: every other room's doctor (or the team member in their place) nods with a small bow and leans in to think, like Dr. Ada
    if(w) w.lean(w.rx + ((A.nodA > 0 ? Math.max(0, Math.sin(t*11))*0.08 : 0) - w.rx)*e, w.rz + ((A.tiltA > 0 ? 0.07 : 0) - w.rz)*ease(6, dt));
    if(on){ player.armR.rotation.x += ((A.reach > 0 ? -1.2 : 0) - player.armR.rotation.x)*e;                  // the player reaches out to examine; hops at the end
      player.group.position.y = A.cheerP > 0 ? Math.abs(Math.sin(A.cheerP*Math.PI/0.45))*0.1 : 0; player.body.scale.y = 1 + Math.sin(t*2.2 + 2)*0.012; }
  }
  function update(dt){
    if(!on && k === 0 && linger <= 0) return;
    t += dt;
    if(zoe && zoe.group.visible) animate(dt);
    if(!on && linger > 0){ linger -= dt;
      if(linger <= 0 || LIFE.stageSpot(S.L.def.dept).busy || Math.hypot(playerPos.x - zoe.group.position.x, playerPos.z - zoe.group.position.z) > 7){ linger = 0; zoe.group.visible = false; } }
    k += ((on ? 1 : 0) - k) * (REDUCED ? 1 : ease(4.5, dt)); if(!on && k < 0.004) k = 0; if(on && k > 0.996) k = 1;
    if(on){ shot(); var kk = REDUCED ? 1 : ease(5, dt); curP.lerp(shotP, kk); curL.lerp(shotL, kk); }
    if(k > 0){
      camera.position.lerp(curP, k); v.copy(camLook).lerp(curL, k); camera.lookAt(v.x, v.y, v.z);
      // the free part of the screen (beside or above the lesson sheet) becomes the middle of the picture
      var W = window.innerWidth, H = window.innerHeight, tx = 0, ty = 0;
      if(on){ if(!sheet || (sheetAt -= dt) < 0){ sheetAt = 0.2; var c = LESSON.card(); sheet = c ? c.getBoundingClientRect() : null; }
        if(sheet){ if(sheet.width < W*0.7) tx = (W - sheet.left)/2; else ty = (H - sheet.top)/2; } }
      var ko = REDUCED ? 1 : ease(6, dt); off.x += (tx - off.x)*ko; off.y += (ty - off.y)*ko;
      if(Math.abs(off.x) > 0.5 || Math.abs(off.y) > 0.5) camera.setViewOffset(W, H, off.x, off.y, W, H); else if(camera.view) camera.clearViewOffset();
      CUT.a.value.copy(camera.position); CUT.b.value.copy(curL); CUT.end.value = 0.92; CUT.p.value = 0; CUT.near.value = 0.9*k + CUT.near.value*(1 - k);
      camera.updateMatrixWorld();
      if(on) place();
    } else if(camera.view){ off.x = off.y = 0; camera.clearViewOffset(); }
  }
  // ----- what the lesson asks of the stage -----
  function say(text, secs){
    if(!on || !layer) return;
    if(!bubble){ bubble = document.createElement("div"); bubble.className = "stg-bubble"; bubble.setAttribute("role", "status"); layer.appendChild(bubble); }
    bubble.textContent = text; bubbleT = secs || 0; AUDIO.sfx("pop");
  }
  function hush(){ if(bubble && bubble.parentNode) bubble.parentNode.removeChild(bubble); bubble = null; }
  // v24: the original game's team members (names as in MENTORS, which is out of reach here) stand by the bed for their own steps. Their looks are new (the
  // original has none). Not in the hospital's people list, so nobody walks into them or can start a chat with them.
  var GUESTS = {Physiotherapist: {name: "Physio Maya", age: 31, skin: "#d9a066", hair: "#2b1a10", hairStyle: "long", shirt: "#2a9d8f", pants: "#264653", shoes: "#ffffff", badge: true},
    Audiologist: {name: "Audiologist Ravi", age: 40, skin: "#b07a4f", hair: "#1d1410", hairStyle: "short", shirt: "#a78bfa", pants: "#3d3a6b", shoes: "#2b3440", badge: true},
    "EEG technician": {name: "EEG technician Sol", age: 27, skin: "#f3c9a0", hair: "#8b4a2b", hairStyle: "bun", shirt: "#f4a261", pants: "#6d4c41", shoes: "#ffffff", badge: true},
    Dietitian: {name: "Dietitian Omari", age: 35, skin: "#7a4a2a", hair: "#1d1410", hairStyle: "bald", shirt: "#90be6d", pants: "#3a5a40", shoes: "#ffffff", badge: true},
    Radiographer: {name: "Radiographer Jun", age: 38, skin: "#e0b48a", hair: "#1d1410", hairStyle: "short", shirt: "#4fc3f7", pants: "#37474f", shoes: "#2b3440", badge: true},   // v25: Milo's X-ray (look is new)
    "Lab scientist": {name: "Lab scientist Bea", age: 44, skin: "#f1d1b5", hair: "#9e9e9e", hairStyle: "bun", shirt: "#ffd166", pants: "#355070", shoes: "#2b3440", coat: true, badge: true}};
  var guest = null;
  function setGuest(role){
    var name = on && GUESTS[role] ? GUESTS[role].name : null;
    if(guest && guest.name === name) return;
    if(guest){ scene.remove(guest.g); disposeTree(guest.g); if(guest.el.parentNode) guest.el.parentNode.removeChild(guest.el); guest = null; docOut(false); }
    if(!name) return;
    // the rooms only have space in view for one grown-up by the bed, so the team member takes the doctor's place for their step
    var b = S.sp.bed, at = {x: b.x + S.f.x*DOC.f - S.s.x*DOC.s, z: b.z + S.f.z*DOC.f - S.s.z*DOC.s};
    var p = buildLite(GUESTS[role]), e = document.createElement("div");
    p.group.position.set(at.x, 0, at.z); p.group.rotation.y = Math.atan2(b.x - at.x, b.z - at.z); scene.add(p.group); docOut(true);
    e.className = "stg-name"; e.setAttribute("aria-hidden", "true"); e.textContent = name; layer.appendChild(e);
    guest = {g: p.group, top: p.top, el: e, name: name, x: +at.x.toFixed(2), z: +at.z.toFixed(2), rx: 0, rz: 0,
      lean: function(rx, rz){ guest.rx = rx; guest.rz = rz; leanBody(p, rx, rz); }};
  }
  function docOut(out){ if(docBack) docBack.out(out); else if(adaSave) roamer.group.visible = !out; }   // the room's doctor steps out of the picture for a team member's step
  function clearSpots(){ spots.forEach(function(sp){ if(sp.el.parentNode) sp.el.parentNode.removeChild(sp.el); }); spots = []; if(tool && tool.el.parentNode) tool.el.parentNode.removeChild(tool.el); tool = null; }
  function setSpots(hs, pick){
    clearSpots();
    hs.forEach(function(h, i){ var at = anchorFor(h.label), b = document.createElement("button"); b.type = "button"; b.className = "stg-spot"; b.setAttribute("aria-label", h.label);
      b.addEventListener("click", function(){ pick(i, b); }); layer.appendChild(b); spots.push({el: b, at: at, label: h.label, x: 0, y: 0}); });
    if(on && k > 0) place();
    return spots.map(function(sp){ return sp.el; });
  }
  function canSpot(hs){ return !!zoe && hs.every(function(h){ return !!anchorFor(h.label); }); }
  function lockSpots(){ spots.forEach(function(sp){ sp.el.classList.add("off"); sp.el.tabIndex = -1; }); }
  function prop(icon){                                // v24: a procedure's tool beside the patient (one at a time; gone at the next step)
    if(!on || !layer || !icon || !zoe) return;
    if(tool && tool.el.parentNode) tool.el.parentNode.removeChild(tool.el);
    var e = document.createElement("div"), d = zoe.dims; e.className = "stg-tool"; e.setAttribute("aria-hidden", "true"); e.textContent = icon; layer.appendChild(e);
    tool = {el: e, icon: icon, at: function(){ return wpos(zoe.body, S.near*d.w*1.5, d.shoulderY - 0.12, d.w*0.9); }}; if(k > 0) place();
  }
  function placeTool(icon, i){ if(!spots[i]) return; var e = document.createElement("div"); e.className = "stg-tool"; e.setAttribute("aria-hidden", "true"); e.textContent = icon; layer.appendChild(e); tool = {el: e, at: spots[i].at}; }
  function confetti(){
    if(REDUCED || !layer) return;
    var c = document.createElement("div"); c.className = "confetti"; c.setAttribute("aria-hidden", "true");
    for(var i = 0; i < 28; i++){ var s2 = document.createElement("span"); s2.textContent = ["\u2B50", "\u2764\uFE0F", "\u2728", "\uD83D\uDC9B"][i % 4]; s2.style.left = (Math.random()*100) + "%"; s2.style.animationDelay = (Math.random()*0.9) + "s"; c.appendChild(s2); }
    layer.appendChild(c); setTimeout(function(){ if(c.parentNode) c.parentNode.removeChild(c); }, 4200);
  }
  function cheerUp(){ zoe.setMood(zoe.mood === "worried" ? "ok" : "happy"); }
  function react(what){
    if(!on) return;
    if(what === "found"){ cheerUp(); A.hop = 0.45; }
    else if(what === "giggle"){ A.wig = 0.6; }
    else if(what === "good"){ cheerUp(); A.nod = 0.7; A.nodA = 0.9; }
    else if(what === "think"){ A.tiltA = 1.4; }
    else if(what === "model"){ A.pointA = 600; A.lookAda = 600; }
    else if(what === "cheer"){ zoe.setMood("happy"); zoe.sticker.visible = true; A.wave = 7; A.hop = 1.8; A.clapA = 4.5; A.cheerP = 1.35; A.pointA = A.lookAda = 0; confetti(); AUDIO.sfx("success"); }
  }
  function scene2(kd){ kind = kd; }
  function step(st, moodAt){ clearSpots(); hush(); setGuest(st && st.role); A.pointA = A.lookAda = A.reach = 0; kind = st && (st.type === "examine" || st.type === "coverage") ? "close" : "group"; if(moodAt) zoe.setMood(moodAt); sheet = null; }
  return {begin: begin, end: end, update: update, isOn: function(){ return on; }, say: say, hush: hush, setSpots: setSpots, canSpot: canSpot, lockSpots: lockSpots, placeTool: placeTool, prop: prop,
    react: react, scene: scene2, step: step, mood: function(m){ if(zoe) zoe.setMood(m); },
    state: function(){ return {on: on, k: +k.toFixed(3), kind: kind, mood: zoe ? zoe.mood : null, visible: !!(zoe && zoe.group.visible), sticker: !!(zoe && zoe.sticker.visible), bubble: bubble ? bubble.textContent : null,
      spots: spots.map(function(sp){ return {label: sp.label, x: Math.round(sp.x), y: Math.round(sp.y), done: sp.el.classList.contains("done"), hint: sp.el.classList.contains("hint"), lx: +zoe.group.worldToLocal(sp.at().clone()).x.toFixed(3)}; }), doc: !!docBack, kept: LIFE.stageKept(), tool: tool ? (tool.icon || tool.el.textContent) : null, nod: +A.nodA.toFixed(2), tilt: +A.tiltA.toFixed(2), lean: guest || docBack ? [+(guest || docBack).rx.toFixed(3), +(guest || docBack).rz.toFixed(3)] : null, docShown: docG ? docG.visible : null, guest: guest ? {name: guest.name, x: guest.x, z: guest.z, label: guest.el.parentNode ? guest.el.style.transform : null} : null, docAt: on && docG ? {x: +docG.position.x.toFixed(2), z: +docG.position.z.toFixed(2)} : null,   // v23: lx < 0 = the patient's own right side
      zoe: zoe ? {x: +zoe.group.position.x.toFixed(2), y: +zoe.group.position.y.toFixed(2), z: +zoe.group.position.z.toFixed(2)} : null, ada: {x: +roamer.group.position.x.toFixed(2), z: +roamer.group.position.z.toFixed(2)}, offset: {x: Math.round(off.x), y: Math.round(off.y)}}; }};
})();

// ==================== v17: the lesson engine (LD NESv17, Claude Code) ====================
// Every department has two lessons. Lesson 1 of the four ground-floor departments is the cartoon activity built in
// v15/v16 (ECG, X-ray, breathing check, tooth care). Every other lesson plays one of the original game's own cases
// (index.html is not changed: its case data, drawings and step renderers are copied here, unchanged, inside this
// private scope), arranged as SHOW (meet the patient, teaching models) -> PRACTICE (examine, labs, procedures, sorting,
// tests) -> APPLY (compare pictures, make the call) -> FEEDBACK (what happened, why, what you learned, sources).
// Wrong answers never punish: Help glows the right spot, "Think again" explains, and you can try again.
var LESSON = (function(){
