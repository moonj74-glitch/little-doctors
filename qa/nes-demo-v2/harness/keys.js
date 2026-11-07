const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const ctx = await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}); const p = await ctx.newPage();
  await p.goto('file://' + require('node:path').resolve(process.argv[2] || '.', 'nes-demo.html')); await p.waitForTimeout(400); await p.tap('#bStart'); await p.waitForTimeout(1200);
  const cam=()=>p.evaluate(()=>window.__NES_DEMO__.cam());
  for (const k of ['KeyQ','KeyE','Equal','Minus','NumpadAdd','NumpadSubtract']) { const a=await cam(); await p.keyboard.press(k); await p.waitForTimeout(80); const c=await cam(); console.log(k, 'yaw', (c.yaw-a.yaw).toFixed(2), 'zoom', (c.zoom-a.zoom).toFixed(2)); }
  // two-finger pinch on the view
  const cdp = await ctx.newCDPSession(p); const a=await cam();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:150,y:420,id:1},{x:240,y:420,id:2}]});
  for (let i=1;i<=8;i++) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:150-i*10,y:420,id:1},{x:240+i*10,y:420,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const c=await cam(); console.log('pinch', 'zoom', a.zoom, '->', c.zoom, 'yaw change', (c.yaw-a.yaw).toFixed(2));
  await b.close();
})();
