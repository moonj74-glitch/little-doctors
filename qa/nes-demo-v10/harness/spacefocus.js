// Reproduces: after clicking any HUD button with the mouse, Space/Enter next to the ECG no longer opens it.
const { chromium } = require('playwright'), path = require('node:path');
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1280,height:800}});
  await p.goto('file://' + path.resolve(process.argv[2], 'nes-demo.html')); await p.waitForTimeout(500);
  await p.click('#bStart'); await p.waitForTimeout(200);
  const hold=async(k,cond)=>{await p.keyboard.down(k);for(let i=0;i<300;i++){const q=await p.evaluate(()=>window.__NES_DEMO__.pos());if(cond(q))break;await p.waitForTimeout(30);}await p.keyboard.up(k);};
  await hold('KeyA',q=>q.x<=-4.5); await hold('KeyW',q=>q.z<=-5.0);
  const st = async () => p.evaluate(()=>({overlay:getComputedStyle(document.getElementById('overlay')).display, cam:window.__NES_DEMO__.cam().mode, focus:document.activeElement.id||document.activeElement.tagName}));
  console.log('A. never clicked a HUD button, focus:', (await st()).focus); await p.keyboard.press('Space'); await p.waitForTimeout(150); console.log('   Space ->', await st());
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  await p.click('#bCam'); await p.waitForTimeout(100); console.log('B. clicked CAM with the mouse ->', await st());
  await p.keyboard.press('Space'); await p.waitForTimeout(150); console.log('   Space ->', await st());
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  await p.keyboard.press('Enter'); await p.waitForTimeout(150); console.log('   Enter ->', await st());
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  await p.click('#bRotR'); const y0 = await p.evaluate(()=>window.__NES_DEMO__.cam().yaw); await p.keyboard.press('Space'); await p.waitForTimeout(100);
  console.log('C. clicked ▶ then Space -> yaw change', ((await p.evaluate(()=>window.__NES_DEMO__.cam().yaw))-y0).toFixed(2), await st());
  await p.keyboard.press('Escape');
  await b.close();
})();
