// ---------- Drag a button onto a target (a tap still works as a normal click) ----------
// Used for procedure tools (drop on the picture) and sort cards (drop on a group). The click that a
// browser may send after a drag is ignored by the button's own handler (el.__dragged, cleared by the next press).
function enableDropDrag(elm, targets, onDrop){
  var drag = null;
  elm.classList.add("draggable");
  function hit(e){
    var list = targets();
    for(var i = 0; i < list.length; i++){
      var r = list[i].getBoundingClientRect();
      if(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return list[i];
    }
    return null;
  }
  function clear(){ targets().forEach(function(n){ n.classList.remove("droptarget"); }); }
  elm.addEventListener("pointerdown", function(e){
    elm.__dragged = false;                     // a new press is a new tap or drag
    if(e.button > 0 || elm.disabled) return;
    var d = drag = {x: e.clientX, y: e.clientY, id: e.pointerId, on: false, touch: e.pointerType !== "mouse", armed: e.pointerType === "mouse"};
    if(d.touch) setTimeout(function(){ if(drag === d && !d.on){ d.armed = true; elm.classList.add("lifted"); } }, 180);
    else { try{ elm.setPointerCapture(e.pointerId); }catch(err){} }
  });
  // Once a card is picked up, the finger moves the card instead of the page.
  elm.addEventListener("touchmove", function(e){ if(drag && (drag.on || drag.armed) && e.cancelable) e.preventDefault(); }, {passive: false});
  elm.addEventListener("pointermove", function(e){
    if(!drag || e.pointerId !== drag.id) return;
    if(!drag.touch && e.buttons === 0){ end(e); return; }      // the button was released somewhere we didn't hear
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if(!drag.on){
      if(Math.abs(dx) + Math.abs(dy) < 12) return;
      if(!drag.armed && Math.abs(dy) >= Math.abs(dx)){ drag = null; elm.classList.remove("lifted"); return; }   // a swipe: let the page scroll
      drag.on = true;
      try{ elm.setPointerCapture(e.pointerId); }catch(err){}
      elm.classList.add("dragging");
    }
    elm.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.06)";
    var t = hit(e);
    targets().forEach(function(n){ n.classList.toggle("droptarget", n === t); });
  });
  function end(e){
    if(!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    elm.style.transform = "";
    elm.classList.remove("dragging", "lifted");
    clear();
    if(!d.on) return;
    elm.__dragged = true;                      // ignore the click a browser may send right after the drag
    setTimeout(function(){ elm.__dragged = false; }, 0);
    var t = e.type === "pointerup" ? hit(e) : null;
    if(t) onDrop(t);
  }
  elm.addEventListener("pointerup", end);
  elm.addEventListener("pointercancel", end);
}
