const puppeteer=require('puppeteer-core');const http=require('http');const fs=require('fs');const path=require('path');
const root='/downloads/khatm-ly';
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}const t={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'}[path.extname(p)]||'application/octet-stream';r.writeHead(200,{'content-type':t});r.end(d)})}).listen(8766);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
 const pg=await b.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push('pageerror '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
 await pg.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const S=root+'/docs/screenshots/',U='http://localhost:8766/index.html';
 await pg.goto(U,{waitUntil:'networkidle2'});await pg.screenshot({path:S+'01-home.png'});
 const links=await pg.$$eval('#examples a',a=>a.map(x=>[x.textContent,x.getAttribute('href')]));
 const names=['02-valid','03-revoked','04-tampered','05-unknown'];
 for(let i=0;i<links.length;i++){await pg.goto(U+links[i][1],{waitUntil:'networkidle2'});await sleep(400);
  console.log(links[i][0],'=>',await pg.$eval('#state',e=>e.textContent));await pg.screenshot({path:S+names[i]+'.png',fullPage:true});}
 // tamper button on valid
 await pg.goto(U+links[0][1],{waitUntil:'networkidle2'});await sleep(300);
 await pg.click('#tamper');await sleep(500);console.log('after tamper button =>',await pg.$eval('#state',e=>e.textContent));
 // issue flow with demo key
 await pg.goto(U+'#issue',{waitUntil:'networkidle2'});await pg.click('#k-demo');await sleep(600);
 await pg.type('#d-name','مثال: ليلى عمر');await pg.type('#d-title','مثال: دبلوم إدارة الأعمال');await pg.type('#d-serial','EX-0100');
 await pg.screenshot({path:S+'06-issue-form.png',fullPage:true});
 await pg.click('#docform button[type=submit]');await sleep(800);
 await pg.screenshot({path:S+'07-issued-cert.png',fullPage:true});
 const link=await pg.$eval('#o-link',e=>e.value);console.log('issued link length',link.length);
 await pg.goto(link,{waitUntil:'networkidle2'});await sleep(400);console.log('issued verify =>',await pg.$eval('#state',e=>e.textContent));
 // new key flow -> unknown issuer
 await pg.goto(U+'#issue',{waitUntil:'networkidle2'});await pg.type('#k-id','test-univ');await pg.type('#k-name','جامعة اختبار');await pg.click('#k-gen');await sleep(700);
 console.log('registry warn:',await pg.$eval('#k-reg-warn',e=>e.hidden+' '+e.textContent.slice(0,40)));
 await pg.type('#d-name','مثال: خالد');await pg.type('#d-title','مثال: شهادة');await pg.type('#d-serial','T-1');await pg.click('#docform button[type=submit]');await sleep(700);
 const l2=await pg.$eval('#o-link',e=>e.value);await pg.goto(l2,{waitUntil:'networkidle2'});await sleep(300);console.log('new-issuer verify =>',await pg.$eval('#state',e=>e.textContent));
 // XSS in fields
 const xs=Buffer.from(JSON.stringify([1,'demo-issuer','<b>x</b>','<img src=x onerror=alert(1)>','t','2026-01-01','S','2026-01-01'])).toString('base64url');
 await pg.goto(U+'#v='+xs+'.'+'A'.repeat(86),{waitUntil:'networkidle2'});await sleep(300);
 console.log('xss =>',await pg.$eval('#state',e=>e.textContent),'| injected imgs:',await pg.$$eval('#facts img',e=>e.length));
 // garbage
 await pg.goto(U+'#v=abc.def',{waitUntil:'networkidle2'});console.log('garbage =>',await pg.$eval('#home-err',e=>e.hidden+' '+e.textContent));
 // offline after SW
 await pg.goto(U,{waitUntil:'networkidle2'});await sleep(1500);
 console.log('sw controller:',await pg.evaluate(()=>!!navigator.serviceWorker.controller));
 await pg.reload({waitUntil:'networkidle2'});console.log('sw controller after reload:',await pg.evaluate(()=>!!navigator.serviceWorker.controller));
 await pg.setOfflineMode(true);
 await pg.goto(U+links[0][1],{waitUntil:'domcontentloaded'});await sleep(1200);
 console.log('OFFLINE valid =>',await pg.$eval('#state',e=>e.textContent));
 await pg.screenshot({path:S+'08-offline-valid.png',fullPage:true});
 console.log('ERRORS',JSON.stringify(errs));
 await b.close();srv.close();
})();
