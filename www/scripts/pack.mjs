import {copyFile,mkdir,readFile,readdir,writeFile,rm} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {coverPath} from './game-art.mjs';
import {catalogue,renderPages} from './pages.mjs';

// Build each deployable site without other games, tests, generation scripts or developer files.
const root=fileURLToPath(new URL('../',import.meta.url));
const {domain}=JSON.parse(await readFile(join(root,'site.json')));
const target=resolve(process.argv[2]||'dist');
const base=new URL(process.argv[3]||'https://'+domain+'/');
if(!base.pathname.endsWith('/'))base.pathname+='/';
const shared=['app.mjs','style.css','serve.mjs','api/v1/config.json','ads.txt',
  'assets/treasure.webp','assets/css/details.css','assets/css/comments.css','assets/fonts/dm-sans-latin.woff2','assets/fonts/dmsans-OFL.txt',
  'assets/fonts/outfit-latin.woff2','assets/fonts/outfit-OFL.txt',
  ...(await readdir(join(root,'core'))).filter(f=>f.endsWith('.mjs')).map(f=>'core/'+f),
  ...(await readdir(join(root,'assets'))).filter(f=>/\.(woff2|txt|svg|mp4|webm)$/.test(f)).map(f=>'assets/'+f)
];
const art=await readdir(join(root,'assets'));
for(const g of catalogue){
  const folder=join(target,g.slug);
  await mkdir(folder,{recursive:true});
  for(const d of ['games','assets','assets/css','assets/fonts','core','api/v1'])await mkdir(join(folder,d),{recursive:true});
  for(const file of [...shared.filter(file=>(g.id==='padel'||file!=='core/tennis.mjs')&&(g.id==='ping'||!file.startsWith('core/ping-'))&&(g.id==='shuttle'||!file.startsWith('core/shuttle-'))&&(g.id==='fishing'||!['core/fishing-rig.mjs','core/reef-fish.mjs','core/bay-scenery.mjs'].includes(file))&&(g.id==='velvet'||file!=='core/billiards.mjs')&&(g.id==='idol'||file!=='core/stylist.mjs')&&(['ping','padel','shuttle'].includes(g.id)||file!=='core/racquet.mjs')),'games/'+g.id+'.mjs',...art.filter(f=>f===g.id+'.webp'||f===g.id+'-scene.webp'||(g.id==='idol'&&/^nova-.*\.webp$/.test(f))).map(f=>'assets/'+f)]){
    await copyFile(join(root,file),join(folder,file));
  }
  const cover=coverPath(g.id);
  if(cover.startsWith('assets/plays/')){
    await mkdir(join(folder,'assets','plays'),{recursive:true});
    await copyFile(join(root,cover),join(folder,cover));
  }
  await renderPages(folder,[g],base.href);
  // Remove the former generated language entry when reusing a build directory.
  await rm(join(folder,g.slug+'-zh.html'),{force:true});
  await writeFile(join(folder,'README.txt'),`${g.en.name}
English edition · 50 levels · Mobile and desktop

Preview
Run node serve.mjs and open http://127.0.0.1:8124/ in a browser.
The game uses JavaScript modules and needs an HTTP or HTTPS server.

Publishing
Upload this folder's contents together. The game starts in English regardless of browser language.
The canonical play URL is ${base.href}${g.slug}.html
For another host or subdirectory, regenerate the package using scripts/pack.mjs with your deployment base URL.
Progress and inventory are stored in the player's browser.

Rewarded video
The included demo video earns no ad revenue. For live inventory, set video.provider to gam and
video.adUnit to your Google Ad Manager rewarded video unit in api/v1/config.json.
Verify the publisher, consent flow, ad delivery and rewards on your deployment before launch.
`);
  console.log(folder);
}
