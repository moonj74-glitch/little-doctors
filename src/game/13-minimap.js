// ---------- minimap ----------
function drawMap(){
  var g=el.map.getContext("2d");
  g.fillStyle="#202020"; g.fillRect(0,0,120,120);
  var OX = 40*curFloor, SX = 120/28, SZ = 120/(WORLD.z2-WORLD.z1);   // v17: the floor you're on (28 m wide)
  function mx(x){ return (x-OX+14)*SX; } function mz(z){ return (z-WORLD.z1)*SZ; }
  function rect(R,c){ g.fillStyle=c; g.fillRect(mx(R.x1), mz(R.z1), (R.x2-R.x1)*SX, (R.z2-R.z1)*SZ); }
  if(curFloor === 0){ rect(LOBBY,"#3a3a3a"); rect(ROOM_L,"#5a2020"); rect(ROOM_R,"#5a4a20"); rect(ROOM_W,"#204a5a"); rect(ROOM_E,"#205a48"); }
  else { rect({x1: OX-8, x2: OX+8, z1: 0, z2: 10}, "#3a3a3a"); var DD = LESSON.depts(); Object.keys(DEPT_ROOMS).forEach(function(k){ if(DD[k].floor === curFloor) rect(DEPT_ROOMS[k], shade(DD[k].col, -0.25)); }); }
  g.fillStyle = "#ffffff"; g.font = "700 10px system-ui"; g.fillText(FLOOR_NAMES[curFloor], 4, 116);
  var gd = LIFE.guide(); if(gd){ g.fillStyle="#ffc94a"; g.beginPath(); g.arc(mx(gd.x), mz(gd.z), 4, 0, 7); g.fill(); }
  g.fillStyle=PAL.teal; g.fillRect(mx(OX+4.6)-2, mz(8.2)-2, 4, 4);
  g.fillStyle="#ffffff"; g.fillRect(mx(OX+7.6)-2, mz(7.7)-2, 4, 4);   // the lift
  var px=mx(playerPos.x), py=mz(playerPos.z);
  g.save(); g.translate(px,py); g.rotate(playerYaw);
  g.fillStyle=PAL.yellow; g.beginPath(); g.moveTo(0,-5); g.lineTo(4,4); g.lineTo(-4,4); g.closePath(); g.fill();
  g.restore();
  if(curFloor === 0){ g.fillStyle=PAL.lblue; g.fillRect(mx(roamer.group.position.x)-2, mz(roamer.group.position.z)-2, 4, 4); }
}
function drawMapV15(){
  var g=el.map.getContext("2d");
  function rect(R,c){ g.fillStyle=c; g.fillRect((R.x1+8)*7.5, (R.z1+8)*6.7, (R.x2-R.x1)*7.5, (R.z2-R.z1)*6.7); }
  rect(LOBBY,"#3a3a3a"); rect(ROOM_L,"#5a2020"); rect(ROOM_R,"#5a4a20");
  g.fillStyle=PAL.teal; g.fillRect((4.6+8)*7.5-2, (8.2+8)*6.7-2, 4, 4);
  g.fillStyle=PAL.red; g.fillRect((-4.5+8)*7.5-2, (-6.6+8)*6.7-2, 4, 4);
  g.fillStyle=PAL.yellow; g.fillRect((4.5+8)*7.5-2, (-6.6+8)*6.7-2, 4, 4);
  var px=(playerPos.x+8)*7.5, py=(playerPos.z+8)*6.7;
  g.save(); g.translate(px,py); g.rotate(playerYaw);
  g.fillStyle=PAL.yellow; g.beginPath(); g.moveTo(0,-5); g.lineTo(4,4); g.lineTo(-4,4); g.closePath(); g.fill();
  g.restore();
  g.fillStyle=PAL.lblue; g.fillRect((roamer.group.position.x+8)*7.5-2, (roamer.group.position.z+8)*6.7-2, 4, 4);
  g.fillStyle=PAL.green; g.fillRect((4.6+8)*7.5-2, (7.6+8)*6.7-2, 4, 4);
}


// ==================== v15: the living hospital (LD NESv15, Claude Code) ====================
// Patients arrive through the entrance (some with family), register at reception, wait, are called by name, are seen
// in Cardiology or Orthopedics, sometimes with the player's help, and go home. Staff walk, escort, chat and greet.
// One seeded simulation (?seed=N for repeatable runs); a hard cap on how many people are inside; music and sounds.

