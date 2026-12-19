// ---------- audio: original synthesized music + effects; off until the player starts; never needed to play ----------
var AUDIO = (function(){
  var ctx = null, master, musicGain, sfxGain, murmurGain, noiseBuf, schedT = 0, step = 0, timer = 0, fileEl = null;
  var st = {music: true, sfx: true, mv: 0.45, sv: 0.7}, ducked = false;   // v19: ducked = read-aloud is speaking
  // Music tracks. The built-in one is an original tune made here (no recordings). The game's owner can add music files later:
  // {id:"my-song", title:"My song", src:"music/my-song.mp3"} (same-origin file; the CSP's default-src 'self' allows it).
  var TRACKS = [{id: "morning-rounds", title: "Morning Rounds (original, built in)", bpm: 96,
    chords: [[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59],[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,62]],
    melody: [72,0,76,79, 77,76,74,0, 72,74,76,0, 74,72,69,0, 72,0,76,79, 81,79,77,76, 74,76,72,0, 74,0,72,0]}];
  var track = TRACKS[0];
  function f(m){ return 440 * Math.pow(2, (m-69)/12); }
  function load(){ var s = loadDemoSave(); if(s.audio) Object.keys(st).forEach(function(k){ if(s.audio[k] !== undefined) st[k] = s.audio[k]; }); }
  function save(){ var s = loadDemoSave(); s.audio = {music: st.music, sfx: st.sfx, mv: st.mv, sv: st.sv}; saveDemoSave(s); }
  function apply(){
    if(!ctx) return;
    musicGain.gain.setTargetAtTime(st.music ? st.mv*0.5*(ducked ? 0.3 : 1) : 0, ctx.currentTime, 0.15);
    sfxGain.gain.setTargetAtTime(st.sfx ? st.sv : 0, ctx.currentTime, 0.05);
    if(fileEl){ if(st.music) fileEl.play().catch(function(){}); else fileEl.pause(); }
  }
  function start(){                                   // called from a user gesture (Start button / sound panel)
    if(ctx){ if(ctx.state === "suspended") ctx.resume(); apply(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return false;
    try{ ctx = new AC(); }catch(e){ return false; }
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0; sfxGain.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0), b = 0; for(var i=0;i<d.length;i++){ b = (b + 0.02*(Math.random()*2-1)) / 1.02; d[i] = b*3.5; }
    murmurGain = ctx.createGain(); murmurGain.gain.value = 0;
    var src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 520; bp.Q.value = 0.8;
    src.connect(bp); bp.connect(murmurGain); murmurGain.connect(sfxGain); src.start();
    if(track.src){ fileEl = new Audio(track.src); fileEl.loop = true; try{ ctx.createMediaElementSource(fileEl).connect(musicGain); }catch(e){} }
    else { schedT = ctx.currentTime + 0.1; timer = setInterval(schedule, 100); }
    document.addEventListener("visibilitychange", function(){ if(!ctx) return; if(document.hidden) ctx.suspend(); else ctx.resume(); });
    ctx.resume(); apply();
    return true;
  }
  function note(freq, t, dur, type, vol, dest){
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.08, dur*0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  function schedule(){                                // lookahead scheduler: soft pads, bass and a bell melody
    if(!ctx || ctx.state !== "running") return;
    var beat = 60 / track.bpm, half = beat/2;
    while(schedT < ctx.currentTime + 0.6){
      var bar = Math.floor(step/8) % track.chords.length, inBar = step % 8, ch = track.chords[bar];
      if(inBar === 0) ch.slice(1).forEach(function(m){ note(f(m), schedT, beat*4, "triangle", 0.05, musicGain); });
      if(inBar === 0 || inBar === 4) note(f(ch[0]-12), schedT, beat*1.6, "sine", 0.16, musicGain);
      var mel = track.melody[step % track.melody.length];
      if(mel && step % 2 === 0) note(f(mel), schedT, beat*0.9, "sine", 0.07, musicGain);
      schedT += half; step++;
    }
  }
  function sfx(kind){
    if(!ctx || !st.sfx || ctx.state !== "running") return;
    var t = ctx.currentTime;
    if(kind === "chime"){ note(f(76), t, 0.7, "sine", 0.22, sfxGain); note(f(72), t + 0.38, 0.9, "sine", 0.22, sfxGain); }
    else if(kind === "success"){ [72,76,79,84].forEach(function(m, i){ note(f(m), t + i*0.09, 0.35, "triangle", 0.16, sfxGain); }); }
    else if(kind === "beep"){ note(1046, t, 0.07, "square", 0.025, sfxGain); }
    else if(kind === "pop"){ note(f(84), t, 0.08, "sine", 0.05, sfxGain); }
    else if(kind === "step" || kind === "door"){
      var s = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      s.buffer = noiseBuf; lp.type = "lowpass"; lp.frequency.value = kind === "step" ? 900 : 2400;
      var dur = kind === "step" ? 0.06 : 0.6, v = kind === "step" ? 0.08 : 0.07;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(lp); lp.connect(g); g.connect(sfxGain); s.start(t, Math.random()*0.5, dur + 0.05);
    }
  }
  function heart(n, bpm){                              // v18: "lub-dub", n beats at bpm (it was a single beep)
    if(!ctx || !st.sfx || ctx.state !== "running") return;
    var t0 = ctx.currentTime + 0.06, beat = 60/(bpm || 76);
    function thump(t, hz, vol){ var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(hz*1.5, t); o.frequency.exponentialRampToValueAtTime(hz, t + 0.07);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17); o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.2); }
    for(var i = 0; i < (n || 4); i++){ thump(t0 + i*beat, 105, 0.5); thump(t0 + i*beat + Math.min(0.3, beat*0.36), 135, 0.34); }
  }
  function murmur(level){ if(ctx && murmurGain) murmurGain.gain.setTargetAtTime(Math.min(0.06, level*0.012), ctx.currentTime, 1.5); }
  load();
  return {start: start, sfx: sfx, heart: heart, murmur: murmur, settings: st, save: save, apply: apply, tracks: TRACKS,
    duck: function(b){ if(ducked === !!b) return; ducked = !!b; apply(); },
    state: function(){ return {started: !!ctx, ctx: ctx ? ctx.state : "none", music: st.music, sfx: st.sfx, mv: st.mv, sv: st.sv, ducked: ducked,
      musicGain: ctx ? +musicGain.gain.value.toFixed(3) : 0, scheduled: step, track: track.title}; }};
})();

