const assert=require('node:assert/strict'), path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'dist');
const aliases={'/':'index.html','/index.html':'index.html','/termos':'termos.html','/privacidade':'privacidade.html','/legal.css':'legal.css'};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1');if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return;}
 const r=aliases[u.pathname]||(/^\/(assets|fonts|claude-assets|live-scenes)\/[^/]+$/.test(u.pathname)?u.pathname:null);
 if(!r){res.writeHead(404).end();return;}
 const f=path.join(dist,r);if(!f.startsWith(dist+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});if(req.method==='HEAD')res.end();else fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch({headless:true});
 try {
 for (const width of [320,390,768,1280,1440]) {
  const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errors=[],out=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(base+'/'))out.push(r.url())});
  await p.goto(base+'/');await p.getByRole('link',{name:'Termos de utilização'}).click();
  for(const name of ['termos','privacidade']) {
   if(!p.url().endsWith('/'+name))await p.goto(base+'/'+name);
   assert(await p.locator('h1').isVisible());assert.equal(await p.locator('h1').count(),1);
   assert.equal(await p.locator('html').getAttribute('lang'),'pt-AO');
   assert((await p.locator('.status').innerText()).includes('não estão em vigor'));
   assert((await p.locator('footer').innerText()).includes('5003976939'));
   assert.equal(await p.locator('script,form,input,iframe').count(),0);
   const metrics=await p.evaluate(()=>({vw:innerWidth,sw:document.documentElement.scrollWidth,word:parseFloat(getComputedStyle(document.querySelector('.logo b')).fontSize),live:parseFloat(getComputedStyle(document.querySelector('.logo-live')).fontSize)}));
   assert(metrics.sw<=metrics.vw+1);assert(Math.abs(metrics.live/metrics.word-(11/27))<.001);
   await p.keyboard.press('Tab');const active=await p.evaluate(()=>document.activeElement.tagName);assert.equal(active,'A');
   if(process.env.PRESENTATION_QA_OUTPUT) await p.screenshot({path:path.join(process.env.PRESENTATION_QA_OUTPUT,'fedha-'+name+'-'+width+'.png'),fullPage:true});
  }
  assert.deepEqual(errors,[]);assert.deepEqual(out,[]);await p.close();
  console.log(width+'px: terms/privacy accessible; no scripts/forms or external requests; brand ratio exact');
 }
 for(const r of ['/cadastro','/registo','/login','/auth/entrar','/conta','/api','/api/v1','/checkout','/pagar','/admin','/painel','/assets','/termos.html','/privacidade.html','/wp-admin'])assert.equal((await fetch(base+r)).status,404,r);
 for(const r of ['/','/termos','/privacidade'])assert.equal((await fetch(base+r,{method:'POST'})).status,405,r);
 console.log('Routes restricted: only presentation, two legal aliases and actual assets.');
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
