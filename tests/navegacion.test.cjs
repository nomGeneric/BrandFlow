const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const routes=['inicio','servicios','portafolio','nosotros','contacto','cotizador'];
function element(dataset={}) { const attrs={}, events={}; return {dataset,attrs,events,hidden:false,focused:false,classList:{toggle(k,v){this[k]=v}},setAttribute(k,v){attrs[k]=v},getAttribute(k){return attrs[k]},removeAttribute(k){delete attrs[k]},addEventListener(k,v){events[k]=v},focus(){this.focused=true}}; }
const menu=element(), nav=element(), main=element(), skip=element(), views=routes.map(view=>element({view})), links=routes.map(route=>element({route})), doc=element(), win=element(), media=element(), location={hash:''};
Object.assign(doc,{getElementById:id=>({menuBoton:menu,navegacion:nav,contenido:main}[id]),querySelectorAll:s=>s==='[data-view]'?views:links,querySelector:()=>skip});
Object.assign(win,{scrollTo(){},matchMedia:()=>media});
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../public_html/assets/js/app.js'),'utf8'),{document:doc,window:win,location,history:{replaceState(a,b,h){location.hash=h}}});
function check(route){assert.deepEqual(views.filter(v=>!v.hidden).map(v=>v.dataset.view),[route]);assert.deepEqual(links.filter(v=>v.attrs['aria-current']==='page').map(v=>v.dataset.route),[route]);assert.match(doc.title,/Brand Flow$/)}
check('inicio'); for(const r of routes){location.hash='#/'+r;win.events.hashchange();check(r)}
location.hash='#/inexistente';win.events.hashchange();check('inicio');assert.equal(location.hash,'#/inicio');
menu.events.click();assert.equal(menu.attrs['aria-expanded'],'true');assert.equal(nav.classList.abierta,true);doc.events.keydown({key:'Escape'});assert.equal(menu.attrs['aria-expanded'],'false');assert.equal(menu.focused,true);
menu.events.click();media.events.change({matches:true});assert.equal(nav.classList.abierta,false);
menu.events.click();nav.events.click({target:{closest:()=>true}});assert.equal(nav.classList.abierta,false);
menu.events.click();doc.events.click({target:{closest:()=>false}});assert.equal(nav.classList.abierta,false);
skip.events.click({preventDefault(){}});assert.equal(main.focused,true);assert.equal(location.hash,'#/inicio');console.log('Navegación simulada: 6 rutas, fallback, menú, Escape, cambio de tamaño, clic exterior y salto al contenido: OK');
