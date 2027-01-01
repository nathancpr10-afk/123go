const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
// Test des parcours : npm run build puis node scripts/test-parcours.cjs (Playwright requis)
const DIST=path.join(__dirname,'..','dist'),OUT=process.argv[2]||path.join(require('os').tmpdir(),'123go-test');
fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,r)=>{let f=path.join(DIST,q.url.split(/[?#]/)[0]);if(!path.extname(f))f=path.join(DIST,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.webp':'image/webp'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
srv.listen(0,async()=>{const port=srv.address().port;const b=await chromium.launch();const c=await b.newContext({viewport:{width:375,height:812},serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(4000);
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const errs=[];p.on('pageerror',e=>errs.push(e.message));
const go=async h=>{await p.goto(`http://localhost:${port}/`+h);await p.reload();await p.waitForTimeout(600)};
let failures=0;
const t=async(n,fn)=>{try{console.log(n,':',await fn()??'ok')}catch(e){failures+=1;console.log(n,'ÉCHEC',e.message.split('\n')[0])}await p.screenshot({path:`${OUT}/flux-${n}.png`})};
const url=()=>p.url().split('#')[1];
await t('favori',async()=>{
 await go('#/');
 // Le cœur est volontairement absent du fil ; il se trouve sur la fiche plat.
 await p.locator('article').first().click();await p.waitForTimeout(350);
 await p.getByRole('button',{name:/Ajouter aux favoris/}).first().click();await p.waitForTimeout(200);
 const saved=await p.evaluate(()=>{const db=JSON.parse(localStorage.getItem('ou-manger:db:v1'));const key=db.sessionAccountId??'guest';return db.favorites[key]?.dishes??[]});
 if(saved.length!==1)throw new Error('favori plat non persisté');
 await go('#/favoris');
 if(await p.locator('article').count()===0)throw new Error('plat absent des favoris');
 return 'favori plat persisté';
});
await t('favoris-vendeurs-retires',async()=>{
 await go('#/favoris');const text=await p.locator('body').innerText();
 if(text.includes('Type de favoris')||text.includes('Vendeurs ('))throw new Error('onglet vendeurs encore présent');
 await go('#/vendeur/v1');
 if(await p.getByRole('button',{name:'Partager',exact:true}).count())throw new Error('partage vendeur encore présent');
 return 'favoris et partage vendeurs retirés';
});
await t('recherche-loupe',async()=>{await go('#/');await p.getByRole('button',{name:'Rechercher',exact:true}).click();await p.waitForTimeout(400);await p.keyboard.type('zzzz');await p.keyboard.press('Enter');await p.waitForTimeout(400);return (await p.locator('body').innerText()).match(/Aucun[^\n]*/)?.[0]||'pas de message vide'});
await t('recherche-page',async()=>{await go('#/recherche');await p.locator('input:visible').first().fill('riz');await p.keyboard.press('Enter');await p.waitForTimeout(500);return url()});
await t('filtres',async()=>{await go('#/');await p.getByRole('button',{name:'Filtrer'}).click();await p.waitForTimeout(500)});
await t('echap-filtres',async()=>{await p.keyboard.press('Escape');await p.waitForTimeout(400);return 'dialogues restants '+await p.locator('[role=dialog]').count()});
await t('fiche-retour',async()=>{await go('#/');await p.locator('article').first().click({position:{x:100,y:200}});await p.waitForTimeout(500);const a=url();await p.goBack();await p.waitForTimeout(500);return a+' -> '+url()});
await t('fiche-directe-fermer',async()=>{await go('#/?plat=d13');await p.keyboard.press('Escape');await p.waitForTimeout(500);return url()+' dialogues '+await p.locator('[role=dialog]').count()});
await t('login-faux',async()=>{await go('#/connexion');const i=await p.$$('input');await i[0].fill('70000000');await i[1].fill('x');await p.keyboard.press('Enter');await p.waitForTimeout(900);return (await p.locator('main, body').first().innerText()).match(/(incorrect|introuvable|aucun compte)[^\n]*/i)?.[0]});
await t('login-vide',async()=>{await go('#/connexion');await p.getByRole('button',{name:'Se connecter'}).click();await p.waitForTimeout(500)});
await t('carte-ouvert',async()=>{await go('#/carte');await p.getByRole('button',{name:'Ouvert',exact:true}).click();await p.waitForTimeout(400)});
await t('titre',async()=>{const r=[];for(const h of['#/','#/favoris','#/carte']){await go(h);r.push(await p.title())}return r.join(' | ')});
await t('scroll-route',async()=>{await go('#/aide');await p.evaluate(()=>scrollTo(0,600));await p.getByRole('link',{name:'Favoris'}).click();await p.waitForTimeout(500);return 'scrollY='+await p.evaluate(()=>scrollY)});
console.log('erreurs JS',errs);if(errs.length)failures+=1;await b.close();srv.close();if(failures)process.exitCode=1});
