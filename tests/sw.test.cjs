const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '../public_html');
const handlers = {}, entries = new Map(), deleted = [];
const origin = 'https://example.test';
let claimed = false, network = 0;
const cache = {
  async addAll(requests) { for (const request of requests) {
    const file = path.join(root, new URL(request.url).pathname.slice(1));
    assert.ok(fs.existsSync(file), file);
    assert.equal(request.cache, 'reload', 'La precarga debe solicitar archivos actualizados');
    entries.set(request.url, new Response(fs.readFileSync(file)));
  } },
  async match(key) { return entries.get(key)?.clone(); }
};
const ctx = {URL,Request,Response, Number, caches: {
  async open() { return cache; },
  async keys() {return ['brandflow-shell-v6-comercial-3','brandflow-shell-%2F-9.6.1','brandflow-shell-%2F-9.4','unrelated','brandflow-shell-%2Fother%2F-9.4'];},
  async delete(key) {deleted.push(key);}
}, self: {registration:{scope:origin+'/'},clients:{async claim(){claimed=true;}},addEventListener(type,fn){handlers[type]=fn;}},
async fetch(){network++; throw new Error('offline');}};
vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'), ctx);
async function life(type) {let p; handlers[type]({waitUntil(v){p=v;}}); await p;}
function request(url, mode='navigate',method='GET') {let p; handlers.fetch({request:{url,mode,method},respondWith(v){p=v;}});return p;}
(async()=>{
 await life('install'); assert.equal(entries.size,26);
 for (const resource of ['assets/css/fonts.css','assets/fonts/space-grotesk.ttf','assets/fonts/dm-sans.ttf']) {
  assert.ok(entries.has(origin+'/'+resource), 'Falta en App Shell: '+resource);
 }
 await life('activate'); assert.ok(claimed); assert.deepEqual(deleted.sort(),['brandflow-shell-%2F-9.6.1','brandflow-shell-%2F-9.4','brandflow-shell-v6-comercial-3'].sort());
 for(const route of ['inicio','servicios','portafolio','nosotros','contacto','cotizador']) {
  const r=await request(origin+'/#/'+route); assert.ok(r.ok); const html=await r.text(); assert.match(html,new RegExp(`data-view="${route}"`)); assert.match(html,/href=["']assets\/css\/fonts\.css["']/);
 }
 for(const key of entries.keys()) assert.ok((await request(key,'cors')).ok);
 for(const url of ['/api/contacto.php','/api/cotizaciones.php','/admin','/admin/','/admin/index.php','/admin/assets/admin.js','/unknown','/assets/js/missing.js']) assert.equal(request(origin+url),undefined,url);
 assert.equal(request('https://external.test/'),undefined);
 assert.equal(request(origin+'/api/cotizaciones.php','cors','POST'),undefined);
 assert.equal(network,0);
 entries.delete(origin+'/assets/img/hero.webp'); assert.equal((await request(origin+'/assets/img/hero.webp','cors')).type,'error');
 console.log('OK: 26 recursos, seis rutas offline simuladas, exclusiones, limpieza y fallo de red.');
})().catch(e=>{console.error(e);process.exitCode=1;});
