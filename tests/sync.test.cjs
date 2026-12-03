// Prueba de lógica con almacenamiento y servidor simulados, no MySQL ni IndexedDB reales.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');
const registros = new Map();
const servidor = new Map();
let online = false, perderRespuesta = true, llamadas = 0;
const db = { listar: async()=>structuredClone([...registros.values()]), obtener: async id=>structuredClone(registros.get(id)), guardar: async r=>{registros.set(r.id,structuredClone(r));return r.id;} };
const window = {dispatchEvent(){}};
const context = {window, BrandFlowDB:db, crypto:webcrypto, navigator:{get onLine(){return online;}}, AbortController, setTimeout, clearTimeout, CustomEvent:class{}, fetch:async(_,opts)=>{
 llamadas++; const r=JSON.parse(opts.body); if(!servidor.has(r.uuid)) servidor.set(r.uuid,servidor.size+1);
 if(perderRespuesta){perderRespuesta=false;throw Error('Respuesta perdida');}
 return {ok:true,status:200,json:async()=>({ok:true,uuid:r.uuid,idServidor:servidor.get(r.uuid),totalServidor:4500})};
}};
vm.runInNewContext(fs.readFileSync('public_html/assets/js/sync.js','utf8'),context);
(async()=>{const sync=window.BrandFlowSync;const uuid=sync.nuevoUUID(); await db.guardar({id:1,uuid,cliente:'Prueba',negocio:'Prueba',servicios:['pwa'],estado:'pendiente',sincronizacion:'pendiente'});
 await sync.procesarPendientes();assert.equal(llamadas,0);assert.equal(registros.get(1).estado,'pendiente');
 online=true;await sync.procesarPendientes();assert.equal(registros.get(1).estado,'pendiente');assert.equal(servidor.size,1);
 await sync.procesarPendientes();assert.equal(registros.get(1).estado,'enviada');assert.equal(registros.get(1).uuid,uuid);assert.equal(servidor.size,1);assert.equal(llamadas,2);
 await sync.procesarPendientes();assert.equal(llamadas,2);console.log('OK: offline, respuesta perdida, reintento con UUID estable, confirmación y no reenvío.');
})().catch(e=>{console.error(e);process.exitCode=1;});
