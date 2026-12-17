// Optional export of the source diagrams for image metadata and sharing cards.
// Run after changing an SVG. The regular site build uses the checked-in files.
import {execFileSync} from 'node:child_process';
import {readdir, mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=new URL('../assets/guides/',import.meta.url);
const browser=await chromium.launch();
const tmp=await mkdtemp(join(tmpdir(),'zupilo-export-'));
try{
  const p=await browser.newPage({viewport:{width:1200,height:720}});
  for(const file of await readdir(base)) {
    if(!file.endsWith('.svg'))continue;
    await p.goto(new URL(file,base).href);
    await p.evaluate(()=>document.fonts.ready);
    const png=join(tmp,'canvas.png');
    await p.screenshot({path:png});
    const filename=fileURLToPath(new URL(file.replace(/svg$/,'webp'),base));
    execFileSync('cwebp',['-quiet','-q','92','-sharp_yuv',png,'-o',filename]);
  }
}finally{await browser.close();await rm(tmp,{recursive:true,force:true});}
