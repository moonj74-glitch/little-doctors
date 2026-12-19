// ---------------------------------------------------------------- Respiratory: lungs, then peak flow
var BREATH_SRC = 'kidshealth.org/en/kids/lungs.html, kidshealth.org/en/kids/word-peak-flow-meter.html, medlineplus.gov/ency/patientinstructions/000043.htm';
function breathCase(){
  var t = lifeTask, name = t ? t.name : null;
  if(name === "Noah") return {readings: [58, 65, 62], zone: "yellow", who: "Noah", end: "Noah and his dad are following the yellow-zone steps on his asthma action plan, and Dr. Noor will check how he's doing. His plan is going home on the fridge."};
  if(t) return {readings: [84, 88, 86], zone: "green", who: name, end: name + "'s highest try is in the green zone today: close to their personal best."};
  return {readings: [72, 78, 75], zone: "yellow", who: "the patient", end: "In real life, each child's doctor sets their own zones and writes the steps in an action plan."};
}
function lungSvg(v){                                  // v 0 = breathed out, 1 = breathed in: lungs get bigger, diaphragm moves down
  var s = 0.82 + v*0.2, dy = 118 + v*16;
  return '<svg viewBox="0 0 200 170" width="220" role="img" aria-label="Model of lungs and diaphragm: ' + (v > 0.6 ? "breathing in" : v < 0.4 ? "breathing out" : "halfway") + '">' +
    '<rect width="200" height="170" rx="14" fill="#eef7ff"/>' +
    '<path d="M100 14 V58 M100 58 L76 80 M100 58 L124 80" stroke="#c0404e" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<g transform="translate(100 88) scale(' + s.toFixed(3) + ') translate(-100 -88)"><ellipse cx="66" cy="88" rx="30" ry="44" fill="#ff9aa2"/><ellipse cx="134" cy="88" rx="30" ry="44" fill="#ff9aa2"/>' +
    '<path d="M76 80 L60 98 M76 80 L74 110 M124 80 L140 98 M124 80 L126 110" stroke="#c0404e" stroke-width="3" fill="none"/></g>' +
    '<path d="M28 ' + dy.toFixed(1) + ' Q100 ' + (dy - 26).toFixed(1) + ' 172 ' + dy.toFixed(1) + '" stroke="#7a5cff" stroke-width="8" fill="none" stroke-linecap="round"/>' +
    '<text x="100" y="164" text-anchor="middle" font-size="12" font-weight="700" fill="#5a3fd6">diaphragm</text></svg>';
}
function openBreath(){
  var k = actKey("breath"), at = ACTPROG[k] || 1;
  [null, breath1, breath2, breath3, breath4, breath5][at]();
}
function breath1(){
  ACTPROG[actKey("breath")] = 1;
  var seenIn = false, seenOut = false;
  showCard(actHead("breath", "breathing check", 1, 5) + '<p><b>Show: how breathing works.</b> Move the slider to make the model breathe out and in. Watch the diaphragm under the lungs.</p>' +
    '<p id="lungPic" style="text-align:center">' + lungSvg(0.5) + '</p>' +
    '<label for="lungSl" style="display:flex;justify-content:space-between;font:700 13px system-ui"><span>Breathe out</span><span>Breathe in</span></label>' +
    '<input type="range" id="lungSl" min="0" max="100" value="50" style="width:100%;min-height:44px" aria-label="Breathe out or in">' +
    '<p id="lungNote" role="status" style="color:#585858">Halfway: the diaphragm is moving and the lungs are changing size.</p>' +
    '<button class="btn stepbtn" id="b1Next" disabled>Next: the peak flow meter &#9654;</button>' + backBtn("bBack") + actFoot(BREATH_SRC));
  var c = el.card, sl = c.querySelector("#lungSl");
  function upd(){ var v = sl.value/100; c.querySelector("#lungPic").innerHTML = lungSvg(v);
    c.querySelector("#lungNote").textContent = v < 0.34 ? "Breathing out: the diaphragm moves back up, and air flows out of the lungs." : v < 0.67 ? "Halfway: the diaphragm is moving and the lungs are changing size." : "Breathing in: the diaphragm moves down, the lungs get bigger, and air rushes in.";
    if(v <= 0.1) seenOut = true; if(v >= 0.9) seenIn = true;
    if(seenIn && seenOut){ c.querySelector("#b1Next").disabled = false; c.querySelector("#lungNote").textContent += " You did both: down to breathe in, up to breathe out!"; } }
  sl.addEventListener("input", upd);
  bindBtn(c.querySelector("#bBack"), hideCard); bindBtn(c.querySelector("#b1Next"), breath2);
}
function breath2(){
  ACTPROG[actKey("breath")] = 2;
  showCard(actHead("breath", "breathing check", 2, 5) + '<p><b>Show: what a peak flow meter measures.</b> A peak flow meter measures how fast air comes out during a hard, fast blow.</p>' +
    '<p>Each try: slide the marker down to zero, stand up straight, take a big breath in, close your lips around the mouthpiece and blow out once, hard and fast. Do three good tries: <b>the highest one counts</b>.</p>' +
    '<p>The reading is compared with the person\'s <b>personal best</b>: their best reading from a time when their breathing was well controlled.</p>' +
    '<button class="btn stepbtn" id="b2Next">Next: practise with the meter &#9654;</button>' + backBtn("bBack") + actFoot(BREATH_SRC));
  bindBtn(el.card.querySelector("#bBack"), hideCard); bindBtn(el.card.querySelector("#b2Next"), breath3);
}
function meterSvg(pct, zero){
  var y = 120 - pct;                                  // marker height on a 0-100 scale
  return '<svg viewBox="0 0 120 140" width="130" role="img" aria-label="Peak flow meter, marker at ' + (zero ? "zero" : pct + " percent") + '">' +
    '<rect x="40" y="12" width="40" height="112" rx="12" fill="#ffffff" stroke="#26445a" stroke-width="3"/>' +
    '<rect x="44" y="' + (y).toFixed(0) + '" width="32" height="5" rx="2" fill="#ef5350"/>' +
    [0, 25, 50, 75, 100].map(function(v){ return '<text x="88" y="' + (124 - v + 4) + '" font-size="10" fill="#26445a">' + v + '</text>'; }).join("") +
    '<rect x="50" y="124" width="20" height="14" rx="4" fill="#ffd166" stroke="#26445a" stroke-width="2"/></svg>';
}
function breath3(){
  ACTPROG[actKey("breath")] = 3;
  var C = breathCase(), tries = [], marker = 50, zero = false;
  function render(){
    showCard(actHead("breath", "breathing check", 3, 5) + '<p><b>Practise: three good tries.</b> Reset the marker to zero before every blow.</p>' +
      '<p style="display:flex;gap:14px;align-items:center;justify-content:center"><span id="mtr">' + meterSvg(marker, zero) + '</span><span id="tries" style="font:800 15px system-ui">' +
      (tries.length ? tries.map(function(v, i){ return 'Try ' + (i + 1) + ': ' + v + '%'; }).join('<br>') : 'No tries yet') + '</span></p>' +
      '<p id="pfNote" role="status" style="color:#585858">' + (tries.length === 3 ? "Three good tries!" : zero ? "Marker at zero. Big breath in, lips around the mouthpiece…" : "First, slide the marker down to zero.") + '</p>' +
      '<button class="btn stepbtn" id="pfReset"' + (tries.length === 3 ? " disabled" : "") + '>0&#65039;&#8419; Reset the marker to zero</button>' +
      '<button class="btn stepbtn" id="pfBlow"' + (tries.length === 3 ? " disabled" : "") + '>&#128168; Blow out once, hard and fast</button>' +
      '<button class="btn stepbtn" id="b3Next"' + (tries.length === 3 ? "" : " disabled") + '>Next: which try counts? &#9654;</button>' + backBtn("bBack") + actFoot(BREATH_SRC));
    var c = el.card;
    bindBtn(c.querySelector("#pfReset"), function(){ marker = 0; zero = true; render(); el.card.querySelector("#pfReset").focus(); });
    bindBtn(c.querySelector("#pfBlow"), function(){
      if(!zero){ c.querySelector("#pfNote").textContent = "Reset the marker to zero first, or the meter can't show a new reading."; c.querySelector("#pfNote").style.color = "#a05a00"; return; }
      var v = C.readings[tries.length]; tries.push(v); marker = v; zero = false; AUDIO.sfx("pop"); render();
      var b = el.card.querySelector(tries.length === 3 ? "#b3Next" : "#pfReset"); if(b) b.focus(); });
    bindBtn(c.querySelector("#bBack"), hideCard); bindBtn(c.querySelector("#b3Next"), function(){ breath4(tries); });
  }
  render();
}
function breath4(tries){
  ACTPROG[actKey("breath")] = 4;
  var C = breathCase(); tries = tries && tries.length === 3 ? tries : C.readings.slice();
  var best = Math.max.apply(null, tries);
  showCard(actHead("breath", "breathing check", 4, 5) + '<p><b>Use it: which try is today\'s reading?</b></p>' +
    '<p style="display:flex;gap:8px;justify-content:center">' + tries.map(function(v, i){ return '<button class="btn" data-v="' + v + '">Try ' + (i + 1) + '<br>' + v + '%</button>'; }).join("") + '</p>' +
    '<p id="b4Note" role="status" style="color:#585858"></p><button class="btn stepbtn" id="b4Next" disabled>Next: read the zone &#9654;</button>' + backBtn("bBack") + actFoot(BREATH_SRC));
  var c = el.card;
  c.querySelectorAll("[data-v]").forEach(function(b){ bindBtn(b, function(){ var ok = +b.getAttribute("data-v") === best, n = c.querySelector("#b4Note");
    n.textContent = ok ? "Yes! The highest of the three tries is the reading for today: " + best + "%." : "Not that one. Look for the biggest number."; n.style.color = ok ? "#007800" : "#a05a00";
    if(ok) c.querySelector("#b4Next").disabled = false; }); });
  bindBtn(c.querySelector("#bBack"), hideCard); bindBtn(c.querySelector("#b4Next"), function(){ breath5(best); });
}
function breath5(best){
  ACTPROG[actKey("breath")] = 5;
  var C = breathCase(); best = best || Math.max.apply(null, C.readings);
  var zones = [{id: "green", label: "Green zone: 80% or more of personal best", col: "#2fbf4a"}, {id: "yellow", label: "Yellow zone: 50 to 79%", col: "#f8b800"}, {id: "red", label: "Red zone: under 50%", col: "#ef5350"}];
  var right = best >= 80 ? "green" : best >= 50 ? "yellow" : "red";
  showCard(actHead("breath", "breathing check", 5, 5) + '<p><b>Use it: put today\'s reading (' + best + '%) in the right zone of the action plan.</b></p>' +
    zones.map(function(z){ return '<button class="btn stepbtn" data-z="' + z.id + '" style="border-left:12px solid ' + z.col + '">' + z.label + '</button>'; }).join("") +
    '<p id="b5Note" role="status" style="color:#585858">Green means go, yellow means caution, red means get help.</p>' +
    '<button class="btn stepbtn" id="b5Done" disabled>Finish &#9654;</button>' + backBtn("bBack") + actFoot(BREATH_SRC));
  var c = el.card;
  c.querySelectorAll("[data-z]").forEach(function(b){ bindBtn(b, function(){ var z = b.getAttribute("data-z"), ok = z === right, n = c.querySelector("#b5Note");
    n.textContent = ok ? (right === "yellow" ? "Yellow zone. Airflow is lower than personal best, so the nurse follows the action plan." : "Green zone: close to personal best. Go!") : "Look again: " + best + "% is " + (right === "green" ? "80% or more." : "between 50 and 79%.");
    n.style.color = ok ? "#007800" : "#a05a00"; if(ok) c.querySelector("#b5Done").disabled = false; }); });
  bindBtn(c.querySelector("#bBack"), hideCard);
  bindBtn(c.querySelector("#b5Done"), function(){ actDone("breath", '<h2>Breathing check done! &#129729;</h2><p>You showed how the diaphragm moves air, did three good peak flow tries, picked the highest one and read the zone.</p><p><b>Dr. Noor:</b> ' + C.end + '</p>'); });
}
