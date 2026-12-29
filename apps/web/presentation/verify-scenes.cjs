const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {chromium}=require('playwright');
const dist=path.resolve(__dirname,'dist');const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const file=path.join(dist,new URL(req.url,'http://127.0.0.1').pathname==='/'?'index.html':new URL(req.url,'http://127.0.0.1').pathname);if(!file.startsWith(dist+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,b=await chromium.launch({headless:true});
try{
 for(const width of [320,390,768,1280,1440]){
  const p=await b.newPage({viewport:{width,height:width<768?844:900},hasTouch:width<768,isMobile:width<768,reducedMotion:'no-preference'});
  const errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('request',r=>requests.push(r.url()));
  await p.goto(base+'/',{waitUntil:'networkidle'});await p.getByRole('heading',{name:'Dinheiro que se ouve.'}).waitFor();
  const svg=await p.locator('#percurso [data-traco]').evaluate(e=>({len:e.getTotalLength(),dash:e.style.strokeDasharray}));
  await p.evaluate(()=>{const r=document.getElementById('percurso');window.scrollTo(0,r.offsetTop+(r.offsetHeight-innerHeight)*.65)});await p.waitForTimeout(350);
  const svg2=await p.locator('#percurso [data-traco]').evaluate(e=>e.style.strokeDasharray);
  assert.notEqual(svg2,svg.dash,'Scroll-driven path animated');
  await p.locator('#live').scrollIntoViewIfNeeded();
  for(const [name,scene,asset] of [['OBS e Streamlabs','largo','obs'],['TikTok LIVE Studio','alto','tiktok'],['PRISM e CameraFi','um','prism'],['Só a app do telemóvel','som',null]]){
   const btn=p.getByRole('button',{name,exact:true});await (width<768?btn.tap():btn.click());await p.waitForTimeout(1050);
   const q=p.locator('.h-ecra__q');
   const result=await q.evaluate(e=>{const a=e.getBoundingClientRect(),cs=getComputedStyle(e); const clipped=[]; const boxes=[];for(const w of e.querySelectorAll('.h-w')){
     const c=getComputedStyle(w);if(c.display==='none'||Number(c.opacity)<.01)continue;
     const r=w.getBoundingClientRect();boxes.push([w.className,Math.floor(r.left-a.left),Math.floor(r.top-a.top),Math.floor(r.width),Math.floor(r.height)]);
     if(r.left<a.left-2||r.top<a.top-2||r.right>a.right+2||r.bottom>a.bottom+2)clipped.push(w.className);
    }return {w:Math.round(a.width),h:Math.round(a.height),bg:cs.backgroundImage,transition:cs.transitionDuration,clipped,boxes};});
   if(asset)assert(result.bg.includes(asset+'.webp'),'Background not applied '+scene);else assert.equal(result.bg,'none');
   assert(!result.clipped.length,JSON.stringify({width,scene,...result}));
   for (let i=0;i<result.boxes.length;i++) for(let j=i+1;j<result.boxes.length;j++){const a=result.boxes[i],z=result.boxes[j];const dx=Math.min(a[1]+a[3],z[1]+z[3])-Math.max(a[1],z[1]);const dy=Math.min(a[2]+a[4],z[2]+z[4])-Math.max(a[2],z[2]);assert(dx<=0||dy<=0,JSON.stringify({width,scene,overlap:[a,z]}));}
   if(process.env.PRESENTATION_QA_OUTPUT && (width===390||width===1440))await q.screenshot({path:path.join(process.env.PRESENTATION_QA_OUTPUT,'fedha-scene-'+width+'-'+scene+'.png')});
   console.log(width,scene,result.w+'×'+result.h,'widgets',JSON.stringify(result.boxes),'clip',result.clipped.length,'transition',result.transition);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(requests.filter(x=>!x.startsWith(base+'/')),[]);
  await p.close();
 }
 console.log('ALL 20 scene layouts PASS (five widths × four scenarios).');
}finally{await b.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
