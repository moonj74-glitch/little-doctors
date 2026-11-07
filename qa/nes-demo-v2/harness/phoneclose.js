const { chromium } = require('playwright');
const O = process.argv[3] + '/';
(async()=>{
  const b = await chromium.launch();
  for (const [name, vp] of [['portrait',{width:390,height:844}],['landscape',{width:844,height:390}]]) {
    const ctx = await b.newContext({viewport:vp, deviceScaleFactor:3, isMobile:true, hasTouch:true}); const p = await ctx.newPage();
    await p.goto('file://' + require('node:path').resolve(process.argv[2], 'nes-demo.html')); await p.waitForTimeout(500);
    await p.tap('.swatch:nth-child(4)'); await p.tap('#bStart'); await p.waitForTimeout(800);
    await p.tap('#bCam'); await p.waitForTimeout(400);
    const mode = await p.evaluate(()=>window.__NES_DEMO__.cam().mode);
    await p.screenshot({path: O + '28-phone-' + name + '-camclose.png'});
    await p.tap('#bCam'); await p.waitForTimeout(400);
    await p.screenshot({path: O + '29-phone-' + name + '-camhigh.png'});
    console.log(name, 'CAM after tap:', mode);
    await ctx.close();
  }
  await b.close();
})();
