const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch();
  for (const variant of ['drag-then-tap', 'joystick-then-tap', 'drag-wait-tap']) {
    const ctx = await b.newContext({viewport:{width:390,height:844}, deviceScaleFactor:3, isMobile:true, hasTouch:true});
    const p = await ctx.newPage(); await p.goto('file://' + require('node:path').resolve(process.argv[2] || '.', 'nes-demo.html')); await p.waitForTimeout(500);
    await p.tap('#bStart'); await p.waitForTimeout(200);
    await p.evaluate(()=>{ window.__ev=[]; const c=document.getElementById('view'); ['pointerdown','pointerup','pointercancel','lostpointercapture'].forEach(t=>c.addEventListener(t,(e)=>window.__ev.push('view:'+t+':'+e.pointerId))); const b=document.getElementById('bCam'); ['pointerdown','click'].forEach(t=>b.addEventListener(t,(e)=>window.__ev.push('cam:'+t))); });
    const cdp = await ctx.newCDPSession(p);
    if (variant === 'joystick-then-tap') {
      const j = await p.locator('#joy').boundingBox(); const cx=j.x+j.width/2, cy=j.y+j.height/2;
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});
      for (let i=1;i<=6;i++) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx,y:cy-i*8}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    } else {
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:234,y:380}]});
      for (let i=1;i<=8;i++) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:234+i*15,y:380}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }
    if (variant === 'drag-wait-tap') await p.waitForTimeout(1500);
    const before = await p.evaluate(()=>window.__NES_DEMO__.cam().mode);
    await p.tap('#bCam'); await p.waitForTimeout(200);
    const after = await p.evaluate(()=>window.__NES_DEMO__.cam().mode);
    console.log(variant, {before, after, events: await p.evaluate(()=>window.__ev)});
    await ctx.close();
  }
  await b.close();
})();
