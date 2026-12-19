  // ---------- progress (the demo's own save; v15/v16 saves count what they already finished) ----------  // ---------- progress (the demo's own save; v15/v16 saves count what they already finished) ----------
  function save(){ return loadDemoSave(); }
  function doneMap(){
    var s = save(), d = Object.assign({}, s.lessons || {});
    if(s.ecg) d["cardio-1"] = d["cardio-1"] || "earlier";
    if(s.xray) d["ortho-1"] = d["ortho-1"] || "earlier";
    if(s.learned && s.learned.breath) d["resp-1"] = d["resp-1"] || "earlier";
    if(s.learned && s.learned.teeth) d["dental-1"] = d["dental-1"] || "earlier";
    return d;
  }
  function markDone(id){                             // true only once the lesson is really saved; a save that can't be read is left as it is
    var s;
    try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"); } catch(e) { return false; }
    if(!s || typeof s !== "object" || Array.isArray(s)) return false;
    s.lessons = s.lessons || {};
    if(!s.lessons[id]) s.lessons[id] = new Date().toISOString().slice(0, 10);
    if(s.lessonAt) delete s.lessonAt[id];
    if(!saveDemoSave(s)) return false;
    if(typeof refreshBoards === "function") refreshBoards();
    return true;
  }
  function placeOf(id){ var s = save(); return s.lessonAt && s.lessonAt[id] || 0; }
  function setPlace(id, i){ var s = save(); s.lessonAt = s.lessonAt || {}; s.lessonAt[id] = i; saveDemoSave(s); }
  function countDone(){ var d = doneMap(); return LESSONS.filter(function(l){ return d[l.id]; }).length; }

