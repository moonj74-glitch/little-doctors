// ---------- the thank-you wall and the sticker wall in the lobby; Zoe's drawing above her bed ----------
var WALLS = {};
function buildRewardWalls(){
  [["thanks", -2.25, "#f48fb1", "Thank-you drawings"], ["stickers", 2.25, "#ffc94a", "My sticker wall"]].forEach(function(w){
    var c = document.createElement("canvas"); c.width = 512; c.height = 300;
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    var mesh = new T.Mesh(new T.PlaneGeometry(2.2, 1.29), cutPatch(new T.MeshBasicMaterial({map: tex}))); mesh.position.set(w[1], 2.02, 0.166); mesh.userData.cut = true; scene.add(mesh);
    wallM().rbox(2.32, 1.41, 0.05, 0.06, w[2], w[1], 2.02, 0.13, 0, 0.02);
    WALLS[w[0]] = {c: c, tex: tex};
    interactables.push({id: w[0], x: w[1], z: 1.3, range: 1.15, label: w[3], col: w[2]});
  });
  flushWalls();
  drawRewardWalls();
}
function drawRewardWalls(){
  if(!WALLS.stickers) return;
  var D = LESSON.depts(), dm = LESSON.doneMap(), all = LESSON.list(), EM = "system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
  var g = WALLS.stickers.c.getContext("2d"), n = LESSON.countDone();
  g.fillStyle = "#fffdf2"; g.fillRect(0, 0, 512, 300);
  g.fillStyle = "#26445a"; g.font = "800 30px system-ui, sans-serif"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText("MY STICKERS", 18, 40);
  g.fillStyle = "#a86a00"; g.font = "800 24px system-ui, sans-serif"; g.textAlign = "right"; g.fillText(n + " / " + all.length, 494, 38);
  g.fillStyle = "#26445a"; g.font = "800 22px " + EM; g.textAlign = "center"; g.fillText("\uD83C\uDF96\uFE0F " + LESSON.badges().length + " / " + Object.keys(D).length, 318, 37);   // v24: badges
  all.forEach(function(l, i){ var cx = 31 + (i % 10)*50, cy = 86 + Math.floor(i/10)*56, got = dm[l.id];   // v21: 9 a row (36 stickers in 4 rows); v25: 10 a row (40 in 4 rows)
    g.beginPath(); g.arc(cx, cy, 23, 0, 7); g.fillStyle = got ? D[l.dept].col : "#e9eef1"; g.fill();
    g.beginPath(); g.arc(cx, cy, 18, 0, 7); g.fillStyle = got ? "#ffffff" : "#f6f8f9"; g.fill();
    g.textAlign = "center"; g.textBaseline = "middle";
    if(got){ g.font = "22px " + EM; g.fillStyle = "#26445a"; g.fillText(D[l.dept].icon, cx, cy + 2); }
    else { g.font = "800 21px system-ui, sans-serif"; g.fillStyle = "#c3ced6"; g.fillText("?", cx, cy + 1); } });
  WALLS.stickers.tex.needsUpdate = true;
  g = WALLS.thanks.c.getContext("2d"); var dr = all.filter(function(l){ return LESSON.drawingOf(l.id); });
  g.fillStyle = "#fff6f8"; g.fillRect(0, 0, 512, 300);
  g.fillStyle = "#26445a"; g.font = "800 30px system-ui, sans-serif"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText("THANK-YOU DRAWINGS", 18, 40);
  dr.forEach(function(l, i){ var x = 6 + (i % 9)*56, y = 58 + Math.floor(i/9)*56, got = dm[l.id], d = LESSON.drawingOf(l.id);   // v21: 8 a row (32 drawings); v25: 9 a row, a little smaller (36 in 4 rows)
    g.save(); g.translate(x + 28, y + 26); g.scale(0.61, 0.61); g.rotate(got ? ((i*37) % 7 - 3)*0.012 : 0);
    if(got){ g.fillStyle = "#ffffff"; g.strokeStyle = "#e7c9d2"; g.lineWidth = 2; rr(g, -44, -25, 88, 50, 6); g.fill(); g.stroke();
      g.textAlign = "center"; g.textBaseline = "middle"; g.font = "22px " + EM; g.fillStyle = "#26445a"; g.fillText(d.art, 0, -5);
      g.font = "700 12px system-ui, sans-serif"; g.fillStyle = "#8a5a6a"; g.fillText(d.name, 0, 16);
      g.beginPath(); g.arc(0, -25, 4, 0, 7); g.fillStyle = "#ef5350"; g.fill(); }
    else { g.setLineDash([5, 5]); g.strokeStyle = "#ecd3da"; g.lineWidth = 2; rr(g, -44, -25, 88, 50, 6); g.stroke(); }
    g.restore(); });
  WALLS.thanks.tex.needsUpdate = true;
}
function badgesHtml(){                               // v24: one badge per department (the original game's own names), gold once all its lessons are done
  var D = LESSON.depts(), ks = Object.keys(D), got = LESSON.badges();
  return '<h3 style="margin:12px 0 2px">&#127894;&#65039; My badges</h3><p style="font-size:12px;color:#5d7a8c;margin:0 0 6px"><b>' + got.length + ' of ' + ks.length + '</b> badges. One for every department where you finish all its lessons.</p>' +
    '<div class="badges" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px">' + ks.map(function(k){ var d = D[k], on = got.indexOf(k) >= 0;
      return '<div class="badge' + (on ? ' got' : '') + '" style="border-radius:18px;padding:6px 8px;text-align:center;font:700 12px system-ui;border:3px solid ' + (on ? '#e0a800' : '#d5dde2') + ';background:' + (on ? '#fff1b8' : '#eef2f4') + ';color:' + (on ? '#26445a' : '#7d8f9b') + '">' +
        '<span style="font-size:20px" aria-hidden="true">' + (on ? d.icon : '&#10067;') + '</span><br>' + LESSON.esc(d.badge) + '<br><span style="font-weight:600">' + LESSON.esc(d.name) + ': ' + LESSON.deptDone(k) + '/' + LESSON.deptCount(k) + '</span></div>'; }).join("") + '</div>';
}
function titlesHtml(){                                // v25: the original game's "You as a nurse / doctor" lines (index.html), word for word
  return '<h3 style="margin:12px 0 2px">&#129658; My titles</h3>' + LESSON.titles().map(function(t){
    return '<div class="titlerow" style="border-radius:14px;padding:6px 10px;margin:6px 0;background:#eef7ff"><b>' + t.icon + ' You as a ' + t.role.toLowerCase() + ': ' + LESSON.esc(t.title) + '</b><br><span style="font-size:13px;color:#5d7a8c">' +
      t.steps + ' ' + t.role.toLowerCase() + ' steps done. ' + (t.next ? t.more + ' more to ' + LESSON.esc(t.next) + '.' : 'Top title reached!') + '</span></div>'; }).join("");
}
function stickerBookHtml(){
  var D = LESSON.depts(), dm = LESSON.doneMap(), all = LESSON.list();
  return '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px">' +
    all.map(function(l){ var d = D[l.dept], got = dm[l.id]; return '<div style="border-radius:12px;padding:6px;font:700 12px system-ui;background:' + (got ? '#fff7d6' : '#eef2f4') + ';color:' + (got ? '#26445a' : '#9aaab5') + '">' +
      '<span style="font-size:20px">' + (got ? d.icon : '&#10067;') + '</span><br>' + l.title + (got ? '<br><span style="color:#2f8f5b">&#10003; ' + (got === "earlier" ? "done" : got) + '</span>' : '') + '</div>'; }).join("") + '</div>';
}
function openFinale(){                                 // v24: the finale: the original game's own ending and certificate (index.html renderCelebration), adapted to lessons
  var D = LESSON.depts(), all = LESSON.list(), name = loadDemoSave().name || "Our new team member";
  var arts = all.map(function(l){ var d = LESSON.drawingOf(l.id); return d ? d.art.replace(/^\uD83D\uDD8D\uFE0F?/, "") : ""; }).filter(Boolean).join(" ");   // each patient once (their drawing without its crayon)
  var badges = LESSON.badges().map(function(k){ return D[k].icon + " " + LESSON.esc(D[k].badge); });
  var tl = LESSON.titles(), team = LESSON.teamDone();   // v25: the original certificate's titles line and "Also worked as"
  showCard('<div class="finale" style="text-align:center"><div style="font-size:44px" aria-hidden="true">&#127881;</div>' +
    '<h2>Thank you, ' + LESSON.esc(name) + '!</h2>' +
    '<p style="margin:0 0 8px">Every patient at Riverbend Kids\' Hospital has been cared for. They all came to say thanks!</p>' +
    '<p style="font-size:24px;line-height:1.4;margin:0 0 10px;overflow-wrap:anywhere" aria-hidden="true">' + arts + '</p>' +
    '<div class="certificate" style="border:3px double #d39e00;border-radius:16px;padding:12px;background:#fffbea;text-align:left">' +
      '<h3 style="margin:0 0 6px;text-align:center">Riverbend Hospital Team Certificate</h3>' +
      '<p style="margin:0 0 6px"><b>' + LESSON.esc(name) + '</b> finished all ' + all.length + ' lessons at Riverbend Kids\' Hospital.</p>' +
      '<p style="margin:0 0 6px">' + tl.map(function(t){ return t.icon + ' ' + LESSON.esc(t.title); }).join(" &middot; ") + '</p>' +
      (badges.length ? '<p style="margin:0 0 6px;font-size:13px">' + badges.join(" &middot; ") + '</p>' : '') +
      (team.length ? '<p style="margin:0 0 6px;font-size:13px">Also worked as: ' + team.map(LESSON.esc).join(" &middot; ") + '</p>' : '') +
      '<p style="margin:6px 0 0">Signed, Nurse Kofi &amp; Dr. Ada</p></div>' +
    '<p style="margin:10px 0 0;color:#5d7a8c">You can visit any room to practise again.</p></div>' +
    '<button class="btn stepbtn autofocus" id="fnClose">Back to the hospital &#9654;</button>');
  bindBtn(el.card.querySelector("#fnClose"), hideCard);
  AUDIO.sfx("success");
}
function openWall(kind){
  var dm = LESSON.doneMap(), all = LESSON.list(), html;
  if(kind === "stickers") html = '<h2>&#11088; My sticker wall</h2><p style="margin-top:-4px"><b>' + LESSON.countDone() + ' of ' + all.length + '</b> stickers. One for every lesson you finish.</p>' + stickerBookHtml() + badgesHtml() + titlesHtml();
  else { var got = all.filter(function(l){ return dm[l.id] && LESSON.drawingOf(l.id); });
    html = '<h2>&#128396;&#65039; Thank-you drawings</h2>' + (got.length ? '<p style="margin-top:-4px">Drawings from the patients you have looked after:</p>' +
      got.map(function(l){ var d = LESSON.drawingOf(l.id); return '<div style="display:flex;gap:10px;align-items:center;background:#fff6f8;border:2px dashed #f0b7c6;border-radius:14px;padding:8px 10px;margin:6px 0"><span style="font-size:30px" aria-hidden="true">' + d.art + '</span><span><b>' + d.caption + '</b><br><span style="font-size:13px;color:#5d7a8c">from ' + d.name + '</span></span></div>'; }).join("")
      : '<p>No drawings yet. When you finish a lesson with a patient, they draw you a picture and it goes up here.</p>'); }
  var cert = kind === "stickers" && LESSON.countDone() === all.length;   // v24
  showCard(html + (cert ? '<button class="btn stepbtn" id="wlCert">&#127942; My certificate</button>' : '') + '<button class="btn stepbtn" id="wlClose">Back to the hospital &#9654;</button>');
  if(cert) bindBtn(el.card.querySelector("#wlCert"), openFinale);
  bindBtn(el.card.querySelector("#wlClose"), hideCard);
}
var zoeArt = null;
function zoeDrawing(){                                 // Zoe's own crayon drawing goes up above her bed once her lesson is finished
  if(zoeArt || !LESSON.doneMap()["cardio-2"]) return;
  var tex = canvasTex(380, 288, function(g, w, h){
    g.fillStyle = "#fffef6"; g.fillRect(0, 0, w, h); g.lineCap = "round"; g.lineJoin = "round";
    function line(pts, col, lw){ g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach(function(q, i){ var x = q[0] + Math.sin(i*2.3 + q[1])*1.6, y = q[1] + Math.cos(i*1.7 + q[0])*1.6; if(i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
    g.fillStyle = "#ffd54f"; g.beginPath(); g.arc(50, 48, 24, 0, 7); g.fill();
    for(var i = 0; i < 8; i++){ var a = i/8*6.283; line([[50 + Math.cos(a)*32, 48 + Math.sin(a)*32], [50 + Math.cos(a)*44, 48 + Math.sin(a)*44]], "#ffb300", 4); }
    line([[14, 232], [120, 228], [250, 234], [366, 229]], "#66bb6a", 7);                                       // grass
    g.fillStyle = "#2b1b12"; g.beginPath(); g.arc(128, 78, 15, 0, 7); g.arc(182, 78, 15, 0, 7); g.fill();       // two hair puffs
    g.fillStyle = "#a86b45"; g.beginPath(); g.arc(155, 100, 27, 0, 7); g.fill();                                // head
    g.fillStyle = "#2b2b2b"; g.beginPath(); g.arc(146, 96, 3, 0, 7); g.arc(165, 96, 3, 0, 7); g.fill();
    g.strokeStyle = "#7a2c2c"; g.lineWidth = 3; g.beginPath(); g.arc(155, 104, 12, 0.25, Math.PI - 0.25); g.stroke();   // a big grin
    g.fillStyle = "#c9b6f2"; g.beginPath(); g.moveTo(155, 126); g.lineTo(120, 196); g.lineTo(190, 196); g.closePath(); g.fill();   // dress
    line([[138, 196], [134, 230]], "#a86b45", 6); line([[172, 196], [176, 230]], "#a86b45", 6);
    line([[138, 148], [112, 170]], "#a86b45", 6); line([[172, 148], [206, 132]], "#a86b45", 6);                 // arms: one holds the stethoscope up
    line([[150, 128], [150, 150], [176, 158], [204, 140]], "#37474f", 3); g.fillStyle = "#90a4ae"; g.beginPath(); g.arc(208, 134, 9, 0, 7); g.fill(); g.strokeStyle = "#37474f"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#ef5350"; heartPath(g, 290, 118, 30); g.fill();                                              // a big heart
    line([[272, 196], [280, 170], [292, 196], [300, 150], [310, 196], [320, 176]], "#ef5350", 3);              // lub-dub
    g.fillStyle = "#4a3b2a"; g.font = "italic 700 17px 'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', system-ui, sans-serif"; g.textAlign = "center";
    g.fillText("\u201CThe cold metal thing", 190, 256); g.fillText("wasn\u2019t scary!\u201D  \u2014 Zoe", 190, 277);
  });
  var x = ROOM_L.x1 + 0.142, mesh = new T.Mesh(new T.PlaneGeometry(0.98, 0.74), cutPatch(new T.MeshBasicMaterial({map: tex}))); mesh.position.set(x + 0.03, 2.0, -1.6); mesh.rotation.y = Math.PI/2; mesh.userData.cut = true;
  var fm = new Mesher(wallMat); fm.rbox(0.05, 0.84, 1.08, 0.02, "#ffcf6b", x, 2.0, -1.6, 0, 0.02); var fr = fm.build(); fr.userData.cut = true;
  var grp = floorGroups[0] || scene; grp.add(fr); grp.add(mesh); zoeArt = mesh;
}

// ==================== v18: a backup file for the 3D hospital's own progress (LD NESv21) ====================
// Only the 3D hospital's save (littleDoctors.cartoonDemo.v1) is written or read here; the original game's save and its
// own backup files are never touched. A file is checked completely before anything is replaced: a file that is not a
// backup, is damaged, or comes from a newer version changes nothing. The save it replaces is kept once, under
// littleDoctors.cartoonDemo.v1.previous.
var BACKUP_APP = "little-doctors-3d-hospital", BACKUP_VERSION = 1;
function backupText(){ return JSON.stringify({app: BACKUP_APP, version: BACKUP_VERSION, exported: new Date().toISOString(), save: loadDemoSave()}, null, 1); }
function backupDownload(){
  try{
    var url = URL.createObjectURL(new Blob([backupText()], {type: "application/json"})), a = document.createElement("a");
    a.href = url; a.download = "little-doctors-3d-hospital-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
    el.bkMsg.textContent = "Backup file requested. Check that it is saved before you clear this browser's data.";
  }catch(e){ el.bkMsg.textContent = "This browser could not make a backup file."; }
}
function backupCheck(text){                           // -> {ok, save, lessons, helped, exported} or {ok: false, error}
  var NO = function(why){ return {ok: false, error: why}; }, o;
  try{ o = JSON.parse(text); }catch(e){ return NO("That file is not a backup: it could not be read."); }
  if(!o || typeof o !== "object" || Array.isArray(o) || o.app !== BACKUP_APP) return NO("That file is not a Little Doctors 3D hospital backup.");
  if(o.version !== BACKUP_VERSION) return NO(typeof o.version === "number" && o.version > BACKUP_VERSION ? "That backup was made by a newer version of the game." : "That backup has a version this game does not know.");
  var s = o.save, out = {}, bad = NO("That backup file is damaged."), col = /^#[0-9a-fA-F]{6}$/, isB = function(v){ return typeof v === "boolean"; }, isO = function(v){ return !!v && typeof v === "object" && !Array.isArray(v); };
  if(!isO(s)) return bad;
  if(s.shirt !== undefined){ if(typeof s.shirt !== "string" || !col.test(s.shirt)) return bad; out.shirt = s.shirt; }
  if(s.look !== undefined){ if(!isO(s.look)) return bad; out.look = {};
    if(s.look.skin !== undefined){ if(typeof s.look.skin !== "string" || !col.test(s.look.skin)) return bad; out.look.skin = s.look.skin; }
    if(s.look.hair !== undefined){ if(typeof s.look.hair !== "string" || !col.test(s.look.hair)) return bad; out.look.hair = s.look.hair; }
    if(s.look.style !== undefined){ if(["short", "curly", "bun", "puffs", "long"].indexOf(s.look.style) < 0) return bad; out.look.style = s.look.style; } }
  if(s.name !== undefined){ if(typeof s.name !== "string" || s.name.length > 60) return bad; var nm = cleanName(s.name); if(nm) out.name = nm; }
  if(s.helped !== undefined){ if(typeof s.helped !== "number" || s.helped !== Math.floor(s.helped) || s.helped < 0 || s.helped > 100000) return bad; out.helped = s.helped; }
  if(s.lessons !== undefined){ if(!isO(s.lessons)) return bad; out.lessons = {};
    for(var k1 in s.lessons){ var v1 = s.lessons[k1]; if(!LESSON.has(k1) || typeof v1 !== "string" || !/^[0-9A-Za-z:.\-]{1,30}$/.test(v1)) return bad; out.lessons[k1] = v1; } }
  if(s.lessonAt !== undefined){ if(!isO(s.lessonAt)) return bad; out.lessonAt = {};
    for(var k2 in s.lessonAt){ var v2 = s.lessonAt[k2]; if(!LESSON.has(k2) || typeof v2 !== "number" || v2 !== Math.floor(v2) || v2 < 0 || v2 > 40) return bad; out.lessonAt[k2] = v2; } }
  var flags = ["ecg", "xray", "firstDone", "readAloud", "welcomed", "roomLessons"];   // v23: roomLessons (the setting)   // v22: welcomed (Kofi said hello)
  for(var i = 0; i < flags.length; i++){ var fv = s[flags[i]]; if(fv !== undefined){ if(!isB(fv)) return bad; out[flags[i]] = fv; } }
  if(s.learned !== undefined){ if(!isO(s.learned)) return bad; out.learned = {};
    for(var k3 in s.learned){ if((k3 !== "breath" && k3 !== "teeth") || !isB(s.learned[k3])) return bad; out.learned[k3] = s.learned[k3]; } }
  if(s.audio !== undefined){ var a = s.audio; if(!isO(a)) return bad; out.audio = {};
    if(a.music !== undefined){ if(!isB(a.music)) return bad; out.audio.music = a.music; } if(a.sfx !== undefined){ if(!isB(a.sfx)) return bad; out.audio.sfx = a.sfx; }
    if(a.mv !== undefined){ if(typeof a.mv !== "number" || !(a.mv >= 0 && a.mv <= 1)) return bad; out.audio.mv = a.mv; } if(a.sv !== undefined){ if(typeof a.sv !== "number" || !(a.sv >= 0 && a.sv <= 1)) return bad; out.audio.sv = a.sv; } }
  var done = Object.assign({}, out.lessons || {}); if(out.ecg) done["cardio-1"] = 1; if(out.xray) done["ortho-1"] = 1; if(out.learned && out.learned.breath) done["resp-1"] = 1; if(out.learned && out.learned.teeth) done["dental-1"] = 1;
  return {ok: true, save: out, lessons: Object.keys(done).length, helped: out.helped || 0, exported: typeof o.exported === "string" ? o.exported.slice(0, 10) : ""};
}
function backupOffer(text){                           // show what is in the file; nothing changes until the player confirms
  var r = backupCheck(text);
  if(!r.ok){ el.bkMsg.textContent = r.error + " Your progress has not been changed."; return r; }
  el.bkMsg.textContent = "";
  el.soundPanel.style.display = "none"; el.bSound.setAttribute("aria-expanded", "false");
  var now = LESSON.countDone();
  showCard('<h2>Restore this backup?</h2><p><b>In the backup file:</b> ' + r.lessons + ' of ' + LESSON.list().length + ' lessons finished, ' + r.helped + ' patients helped' + (r.save.name ? ', doctor\u2019s name ' + r.save.name.replace(/[<>&]/g, "") : '') + (/^\d{4}-\d\d-\d\d$/.test(r.exported) ? ' (saved on ' + r.exported + ')' : '') + '.</p>' +
    '<p><b>On this device now:</b> ' + now + ' lessons finished, ' + LIFE.helped() + ' patients helped.</p>' +
    '<p>Restoring replaces the progress on this device with the backup. The original Little Doctors game is not affected.</p>' +
    '<button class="btn stepbtn" id="bkYes" style="background:#ffd76b">Replace my progress with this backup</button><button class="btn stepbtn" id="bkNo">Cancel: keep my progress as it is</button>');
  bindBtn(el.card.querySelector("#bkYes"), function(){ if(backupApply(r.save)) location.reload(); else { hideCard(); el.bkMsg.textContent = "The backup could not be saved on this device. Your progress has not been changed."; } });
  bindBtn(el.card.querySelector("#bkNo"), function(){ hideCard(); });
  return r;
}
function backupApply(save){
  try{
    var old = localStorage.getItem(SAVE_KEY); if(old !== null) localStorage.setItem(SAVE_KEY + ".previous", old);
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    return localStorage.getItem(SAVE_KEY) === JSON.stringify(save);
  }catch(e){ return false; }
}

