const assert=require('node:assert/strict');
const path=require('node:path'); const fs=require('node:fs');
const http=require('node:http');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  let file=path.join(dist, url.pathname==='/'?'index.html':url.pathname);
  if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end('Not Found');}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true});
 try {
  for(const width of [390,1280]){
   const context=await browser.newContext({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'});
   const p=await context.newPage(),errors=[],requests=[],failures=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
   p.on('request',r=>requests.push(r.url()));
   p.on('requestfailed',r=>failures.push(r.url()+': '+r.failure()?.errorText));
   await p.goto(base+'/',{waitUntil:'networkidle'});
   await p.getByRole('heading',{name:/Manda.*Toca.*Ganha/}).waitFor({timeout:10000});
   await p.waitForTimeout(1800);
   assert(await p.getByText('Pré-lançamento · Demonstração da plataforma. Contas e pagamentos ainda não estão disponíveis.').isVisible());
   assert(await p.locator('a[href^="/auth"],a[href*="/pagar"],form,input,textarea').count()===0);
   assert(await p.locator('iframe').count()>=3);
   const widgetFrames=p.frames().filter(f=>f.url()==='about:srcdoc');
   assert(widgetFrames.length>=1);
   await p.frameLocator('iframe').first().locator('.zone-alert .w1').waitFor({timeout:10000});
   assert(await p.evaluate(()=>document.fonts.check('400 16px Sora')));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.getByRole('button',{name:'Saber mais',exact:true}).first().click();
   await p.waitForTimeout(400);
   assert(await p.evaluate(()=>window.scrollY>250));
   if(width===390){
    await p.getByRole('button',{name:'Menu',exact:true}).click();
    assert(await p.getByRole('button',{name:'Como funciona',exact:false}).first().isVisible());
    assert(await p.locator('.surface-35 a').count()===0);
    await p.getByRole('button',{name:'Como funciona',exact:false}).first().click();
    assert(!await p.locator('.surface-36').count());
   }
   // Visit the full landing to exercise each lazy, presentational widget.
   for(let y=0;y<await p.evaluate(()=>document.body.scrollHeight);y+=650){
    await p.evaluate(y=>window.scrollTo(0,y),y);
    await p.waitForTimeout(120);
   }
   await p.waitForTimeout(1200);
   await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(200);
   if(process.env.PRESENTATION_QA_OUTPUT) await p.screenshot({path:path.join(process.env.PRESENTATION_QA_OUTPUT,'fedha-home-'+width+'.png'),fullPage:true,animations:'disabled'});
   assert.deepEqual(requests.filter(x=>!x.startsWith(base+'/')&&!x.startsWith('about:')),[]);
   assert.deepEqual(requests.filter(x=>/\/(?:v1|api|auth|o|painel|pedido)(?:\/|\?|$)/.test(x.replace(base,''))),[]);
   assert.deepEqual(failures,[]);
   assert.deepEqual(errors,[]);
   console.log(width+'px PASS: '+requests.length+' local asset requests; '+widgetFrames.length+' inert preview frames; no errors or horizontal overflow');
   await context.close();
  }
  for(const url of ['/auth/entrar','/auth/registo','/auth/recover','/painel','/admin','/assistente','/verificacao','/kiami','/kiami/pagar','/kiami/pagar/express','/pedido','/r/abc','/o/demo','/o/secret','/v1/public/platform','/api/v1','/player','/mensagens','/widgets','/sobre','/taxas','/ajuda']){
    const r=await fetch(base+url); assert.equal(r.status,404,url);
  }
  const post=await fetch(base+'/v1/orders',{method:'POST'});assert.equal(post.status,405);
  console.log('22 direct app/marketing routes: 404; POST blocked; landing-only');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
