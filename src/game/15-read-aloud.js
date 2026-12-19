// ---------- v18: read-aloud (the original game reads its words out; the 3D hospital did not) ----------
// Off until switched on ("Read to me" in Settings, or the speaking-head button in a lesson). The small speaker buttons
// beside lesson text always read that one line. Uses the browser's own voice; nothing is sent anywhere.
var SPEAK = (function(){
  // v19: long text is spoken in short pieces (some phone browsers stop a long utterance part-way), the newest words win,
  // and the music is turned down while it speaks. A voice that never says it has finished cannot keep the music down.
  var can = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined", on = false, last = "", count = 0;
  var token = 0, busy = false, busyT = 0, pieces = 0;
  function clean(t){
    var s = String(t || "");
    try{ s = s.replace(new RegExp("[\\u{1F000}-\\u{1FFFF}\\u2190-\\u21FF\\u2600-\\u27BF\\u2B00-\\u2BFF\\uFE0F\\u200D]", "gu"), " "); }catch(e){}
    return s.replace(/\s+/g, " ").trim();
  }
  function chunks(t){
    var parts = t.match(/[^.!?;:]+[.!?;:]*\s*/g) || [t], out = [], cur = "";
    parts.forEach(function(p){
      while(p.length > 180){ var cut = p.lastIndexOf(" ", 180); if(cut < 60) cut = 180; if(cur){ out.push(cur.trim()); cur = ""; } out.push(p.slice(0, cut).trim()); p = p.slice(cut); }
      if((cur + p).length > 180){ out.push(cur.trim()); cur = ""; }
      cur += p;
    });
    if(cur.trim()) out.push(cur.trim());
    return out.filter(function(x){ return x; });
  }
  function setBusy(b){ busyT = 0; if(busy === b) return; busy = b; if(typeof AUDIO !== "undefined" && AUDIO.duck) AUDIO.duck(b); }
  function say(text, force){
    if(!can || (!on && !force)) return false;
    var t = clean(text); if(!t) return false;
    last = t; count++;
    var my = ++token, list = chunks(t), i = 0;
    try{ window.speechSynthesis.cancel(); }catch(e){ return false; }
    function next(){
      if(my !== token) return;
      if(i >= list.length){ setBusy(false); return; }
      var u; try{ u = new window.SpeechSynthesisUtterance(list[i++]); }catch(e){ setBusy(false); return; }
      u.rate = 0.95; u.lang = "en"; u.onend = next; u.onerror = function(){ if(my === token) setBusy(false); };
      pieces++; setBusy(true);
      try{ window.speechSynthesis.speak(u); }catch(e){ setBusy(false); }
    }
    next();
    return true;
  }
  function stop(){ token++; if(can){ try{ window.speechSynthesis.cancel(); }catch(e){} } setBusy(false); }
  // LD Dec 11: leaving the page (another app, the lock button, another tab) stops the voice, as the music already pauses; it doesn't
  // read on to nobody or come back mid-sentence. Read-aloud stays on, so the next card is read as usual.
  if(can && document.addEventListener) document.addEventListener("visibilitychange", function(){ if(document.hidden) stop(); });
  function tick(dt){ if(busy && (busyT += dt) > 14) setBusy(false); }
  function set(v){ on = !!v && can; if(!on) stop(); var s = loadDemoSave(); s.readAloud = on; saveDemoSave(s); }
  return {can: can, isOn: function(){ return on; }, say: say, stop: stop, set: set, tick: tick, chunks: chunks, load: function(){ on = can && !!loadDemoSave().readAloud; },
    state: function(){ return {can: can, on: on, last: last, count: count, pieces: pieces, busy: busy}; }};
})();

