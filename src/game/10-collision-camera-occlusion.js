// ---------- collision / camera occlusion ----------
function blocked(x, z, r){
  for(var i=0;i<solids.length;i++){ var s=solids[i];
    if(x>s.x1-r && x<s.x2+r && z>s.z1-r && z<s.z2+r) return true; }
  if(LIFE.blocks(x, z, r)) return true;
  if(roamer){ var ax = roamer.group.position.x, az = roamer.group.position.z, dn = Math.hypot(x-ax, z-az);   // v13: people are solid
    if(dn < r + 0.3 && dn < Math.hypot(playerPos.x-ax, playerPos.z-az) - 1e-6) return true; }
  return false;
}
function tryMove(dx, dz){
  var r=0.28, x0=playerPos.x, z0=playerPos.z, movedX=false, movedZ=false;
  if(!blocked(playerPos.x+dx, playerPos.z, r)){ playerPos.x+=dx; movedX = true; }
  if(!blocked(playerPos.x, playerPos.z+dz, r)){ playerPos.z+=dz; movedZ = true; }
  // v13 corner assist: walking (mostly) straight into the edge of a door post or a corner, slide round it when a
  // small sidestep would let you through — the doorways stop catching your shoulder.
  var sp = Math.hypot(dx, dz);
  if(!movedZ && Math.abs(dz) > Math.abs(dx)*1.5) nudge(0, dz, sp, r);
  else if(!movedX && Math.abs(dx) > Math.abs(dz)*1.5) nudge(dx, 0, sp, r);
  return Math.hypot(playerPos.x-x0, playerPos.z-z0);
}
function blockedStatic(x, z, r){
  var SL = solidsAll || solids;                       // v17: walkers on every floor
  for(var i=0;i<SL.length;i++){ var s=SL[i]; if(x>s.x1-r && x<s.x2+r && z>s.z1-r && z<s.z2+r) return true; }
  return x < WORLD.x1 + r || x > WORLD.x2 - r || z > LOBBY.z2 - r;   // v16: the whole building (the wings are walled)
}
function nudge(dx, dz, sp, r){
  for(var n=0.08; n<=0.42; n+=0.06){
    for(var sd=-1; sd<=1; sd+=2){
      var ox = dz ? sd*n : 0, oz = dx ? sd*n : 0;
      if(!blocked(playerPos.x+ox, playerPos.z+oz, r) && !blocked(playerPos.x+ox+dx, playerPos.z+oz+dz, r)){
        var step = Math.min(sp, n);
        playerPos.x += dz ? sd*step : 0; playerPos.z += dx ? sd*step : 0;
        return;
      }
    }
  }
}
function pointFree(x, y, z){
  if(y < 0.5) return false;
  for(var j=0;j<walls.length;j++){ var w=walls[j];
    if(x>w.x1-0.25 && x<w.x2+0.25 && z>w.z1-0.25 && z<w.z2+0.25 && y<w.h && y>(w.y0||0)-0.25) return false; }
  return true;
}
// NESv10 H2: line of sight. Returns the fraction t (0..1) along a->b where the segment first enters a wall box
// (grown by `clr` metres), or Infinity when the whole segment is clear. Slab test against every wall/obstacle box.
function segBlock(a, b, clr){
  var best = Infinity, d = [b.x-a.x, b.y-a.y, b.z-a.z], o = [a.x, a.y, a.z];
  for(var j=0;j<walls.length;j++){
    var w=walls[j], lo=[w.x1-clr, (w.y0||0)-clr, w.z1-clr], hi=[w.x2+clr, w.h+clr, w.z2+clr], t0=0, t1=1, ok=true;
    for(var k=0;k<3 && ok;k++){
      if(Math.abs(d[k]) < 1e-9){ if(o[k] < lo[k] || o[k] > hi[k]) ok=false; continue; }
      var ta=(lo[k]-o[k])/d[k], tb=(hi[k]-o[k])/d[k];
      if(ta>tb){ var tt=ta; ta=tb; tb=tt; }
      if(ta>t0) t0=ta; if(tb<t1) t1=tb;
      if(t0>t1) ok=false;
    }
    if(ok && t0<best) best=t0;
  }
  return best;
}
function camPoint(head, yaw, pitch, dist){
  return {x: head.x + Math.sin(yaw)*Math.cos(pitch)*dist, y: head.y + Math.sin(pitch)*dist, z: head.z + Math.cos(yaw)*Math.cos(pitch)*dist};
}
// Stop before the FIRST obstruction on the head->camera segment. If that would put the camera too close to the
// player, raise it (the rooms are open-top, so a steeper view always has a clear line of sight).
var CAM_CLR = 0.12, CAM_MIN = 1.3;
// v14: the player's real head (the anchor passed in may be shifted sideways); a camera spot must see both.
var seeHead = null;
function clearView(anchor, c){
  if(segBlock(anchor, c, CAM_CLR) !== Infinity) return false;
  return !seeHead || segBlock(seeHead, c, 0.03) === Infinity;
}
function placeCamera(head, yaw, pitch, dist, prev){
  var want = camPoint(head, yaw, pitch, dist), t = segBlock(head, want, CAM_CLR);
  if(t === Infinity && clearView(head, want)) return want;
  if(t === Infinity) t = 1;
  // v13: score every clear spot (raising the camera costs more than moving it closer; staying near where the camera
  // already is costs least), so the choice doesn't flip between very different spots from one frame to the next.
  var best = null, bestC = Infinity, stepD = Math.max(0.3, dist*0.1);
  for(var cp2 = pitch; cp2 <= 1.42; cp2 += 0.07){
    for(var cd = dist; cd >= CAM_MIN; cd -= stepD){
      var cc = camPoint(head, yaw, cp2, cd);
      var cost = (cp2 - pitch)*3.0 + (dist - cd)*0.14 + (prev ? Math.hypot(cc.x-prev.x, cc.y-prev.y, cc.z-prev.z)*0.35 : 0);
      if(cost >= bestC) continue;
      if(clearView(head, cc)){ best = cc; bestC = cost; }
    }
  }
  if(best) return best;
  for(var dy = 0.3; dy <= 1.6 && !best; dy += 0.3){
    for(var sg = -1; sg <= 1; sg += 2){
      for(var cd2 = Math.min(dist, 4.5); cd2 >= CAM_MIN; cd2 -= 0.5){
        var cy = camPoint(head, yaw + sg*dy, pitch + 0.15, cd2);
        if(clearView(head, cy)){ var c3 = dy*1.0 + (dist - cd2)*0.14; if(c3 < bestC){ best = cy; bestC = c3; } break; }
      }
    }
  }
  if(best) return best;
  var near = t*dist - 0.1;
  if(near >= CAM_MIN) return camPoint(head, yaw, pitch, near);
  // NESv12: before rising steeply, try a closer, moderately raised spot (keeps the player big on screen)
  var tries = [dist*0.75, dist*0.55, 2.2, 1.6];
  for(var pp = pitch; pp <= pitch + 0.61; pp += 0.2){
    for(var k = 0; k < tries.length; k++){
      if(tries[k] > dist) continue;
      var c2 = camPoint(head, yaw, pp, tries[k]);
      if(clearView(head, c2)) return c2;
    }
  }
  var rd = Math.min(dist, 6.0);                 // NESv12: a raised camera comes no further than 6 m, so the player stays big enough
  for(var p = pitch + 0.1; p < 1.52; p += 0.1){
    var up = camPoint(head, yaw, p, rd);
    if(clearView(head, up)) return up;
  }
  var above = {x: head.x + Math.sin(yaw)*0.05, y: head.y + rd*0.9, z: head.z + Math.cos(yaw)*0.05};
  if(clearView(head, above)) return above;                      // straight above (open-top rooms)
  return camPoint(head, yaw, pitch, Math.max(0.35, near));   // e.g. under a door lintel: closest clear spot on the original line
}

