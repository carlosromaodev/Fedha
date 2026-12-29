const assert=require('node:assert/strict'), path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.txt':'text/plain'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'); if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
 const file=path.join(dist,u.pathname==='/'?'index.html':u.pathname==='/privacidade'?'privacidade.html':u.pathname==='/termos'?'termos.html':u.pathname);
 if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end('Not Found');}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r)); const base='http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch({headless:true});
 try {
  for(const width of [320,390,768,1280,1440]){
   const mobile=width<768;
   const c=await b.newContext({viewport:{width,height:mobile?844:900},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});
   const p=await c.newPage(),err=[],req=[],failed=[];
   p.on('pageerror',e=>err.push(e.message)); p.on('console',m=>{if(m.type()==='error')err.push(m.text())}); p.on('request',r=>req.push(r.url()));p.on('requestfailed',r=>failed.push(r.url()+':'+r.failure()?.errorText));
   await p.goto(base+'/',{waitUntil:'networkidle'});
   await p.getByRole('heading',{name:'Dinheiro que se ouve.'}).waitFor();
   if(process.env.PRESENTATION_QA_OUTPUT) await p.screenshot({path:path.join(process.env.PRESENTATION_QA_OUTPUT,'fedha-new-'+width+'.png'),animations:'disabled'});
   assert.deepEqual(await p.locator('a:not([href^="#"])').evaluateAll(a=>a.map(e=>e.getAttribute('href')).sort()),['/privacidade','/termos','https://app.fedha.live/auth/entrar','https://app.fedha.live/auth/registo','https://app.fedha.live/auth/registo','https://app.fedha.live/auth/registo'],'Only approved legal and prelaunch access links');
   assert(await p.getByRole('link',{name:'Entrar',exact:true}).isVisible(),'Login link visible');
   assert(await p.getByRole('link',{name:'Criar conta',exact:true}).first().isVisible(),'Registration link visible');
   assert.equal(await p.locator('footer form :is(input,button):not(:disabled)').count(),0,'Footer operational');
   assert.equal(await p.locator('iframe').count(),0,'No linked page iframes');
   const metrics=await p.evaluate(()=>({vw:innerWidth,sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth, fonts:document.fonts.check('600 20px Sora')}));
   console.log('metrics',width,metrics);assert(metrics.sw<=metrics.vw+1 && metrics.bw<=metrics.vw+1,'Horizontal overflow'); assert(metrics.fonts);
   let m=p.locator('textarea.h-msg'); await m.fill('Mensagem local de exemplo.'); assert.equal(await m.inputValue(),'Mensagem local de exemplo.');
   let slider=p.locator('[data-fl-arrastar]'); await slider.click(); await p.waitForSelector('[data-a-tocar="sim"]',{timeout:1500});
   await p.waitForSelector('[data-a-tocar="nao"]',{timeout:15000});
   await p.locator('#live').scrollIntoViewIfNeeded();
   for(const [name,scene] of [['OBS e Streamlabs','largo'],['TikTok LIVE Studio','alto'],['PRISM e CameraFi','um'],['Só a app do telemóvel','som']]){
    const btn=p.getByRole('button',{name,exact:true});
    await btn.click(); await p.waitForSelector('.h-ecra__q[data-cena="'+scene+'"]'); assert.equal(await btn.getAttribute('aria-pressed'),'true');
    const bounds=await p.locator('.h-ecra__q').boundingBox(); assert(bounds && bounds.x>=-1 && bounds.x+bounds.width<=width+1,name+' clip');
   }
   await p.locator('#contas').scrollIntoViewIfNeeded();
   await p.locator('.h-corre input').fill('80'); assert(await p.locator('.h-frase').innerText().then(t=>t.includes('80 mensagens')));
   await p.locator('.fl-valores input').last().check(); assert(await p.locator('.h-frase').innerText().then(t=>t.includes('5.000 Kz')));
   const faq=p.locator('#perguntas details').last(); await faq.locator('summary').click(); assert(await faq.evaluate(e=>e.open));
   assert.deepEqual(req.filter(x=>!x.startsWith(base+'/')),[]); assert.deepEqual(failed,[]);
   assert.deepEqual(err,[]);
   console.log(width+'px PASS | '+req.length+' local asset requests; interaction controls, no overflow, network and routes locked');
   await c.close();
  }
  for(const route of ['/auth/entrar','/auth/registo','/auth/recover','/painel','/admin','/assistente','/verificacao','/kiami','/kiami/pagar','/kiami/pagar/express','/pedido','/r/abc','/o/demo','/o/secret','/v1/public/platform','/api/v1','/player','/mensagens','/widgets','/sobre','/taxas','/ajuda','/22-telas-desktop-conta-doador.dc.html','/20-telas-mobile-conta-doador.dc.html','/21-telas-mobile-painel-admin.dc.html']) assert.equal((await fetch(base+route)).status,404,route);
  await b.newPage().then(async p=>{await p.goto(base+'/?__page=21-telas-mobile-painel-admin.dc.html');await p.getByRole('heading',{name:'Dinheiro que se ouve.'}).waitFor();assert.equal(await p.locator('iframe').count(),0);await p.close()});
  assert.equal((await fetch(base+'/v1/orders',{method:'POST'})).status,405);console.log('25 operational routes 404, linked-page switch inert, POST 405.');
 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
