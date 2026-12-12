import assert from 'node:assert/strict';
import {readFileSync,existsSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const root=new URL('../',import.meta.url);const dir=mkdtempSync(join(tmpdir(),'com99-test-'));
try {
  const tsc=process.platform==='win32'?'tsc.cmd':'tsc';
  execFileSync(tsc,['--target','ES2022','--module','commonjs','--strict','--skipLibCheck','--outDir',dir,'src/app/core/models.ts','src/app/core/engine.ts'],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
  writeFileSync(join(dir,'package.json'),'{"type":"commonjs"}');const require=createRequire(import.meta.url);const {validateBank,createAttempt,score,remaining,finish,restore}=require(join(dir,'engine.js'));const {TOPICS,LEVELS}=require(join(dir,'models.js'));
  const bank=JSON.parse(readFileSync(new URL('src/app/data/questions.json',root),'utf8'));validateBank(bank);
  for(const q of bank)if(q.stimulus?.kind==='image')assert(existsSync(new URL('public/'+q.stimulus.value,root)));
  const permutations=new Set();const map=new Map(bank.map(q=>[q.id,q]));
  for(let i=0;i<1000;i++){const a=createAttempt(bank,'simulacro','Prueba',undefined,1000);assert.equal(a.items.length,50);assert.equal(new Set(a.items.map(x=>x.id)).size,50);assert.equal(a.deadline,4501000);for(const t of TOPICS)LEVELS.forEach((l,j)=>assert.equal(a.items.filter(x=>map.get(x.id).topic===t.id&&map.get(x.id).level===l).length,t.quota[j]));for(const item of a.items)assert.deepEqual([...item.order].sort(),[0,1,2,3,4,5]);permutations.add(JSON.stringify(a.items));assert.deepEqual(restore(JSON.stringify(a),bank),JSON.parse(JSON.stringify(a)));assert.equal(score(a,bank).blank,50);for(const item of a.items)a.answers[item.id]=map.get(item.id).correct;assert.equal(score(a,bank).points,100);a.answers[a.items[0].id]=(a.answers[a.items[0].id]+1)%6;delete a.answers[a.items[1].id];assert.deepEqual([score(a,bank).points,score(a,bank).wrong,score(a,bank).blank],[96,1,1]);assert.equal(remaining(a,4501000),0);assert.equal(finish(a,4600000).finishedAt,4501000);}
  assert.equal(permutations.size,1000);for(const t of TOPICS){const a=createAttempt(bank,'practica','Prueba',t.id);assert.equal(a.items.length,15);assert.equal(a.deadline,null);assert(a.items.every(x=>map.get(x.id).topic===t.id));}const d=createAttempt(bank,'desafio','Prueba');assert.equal(d.items.length,20);assert(d.items.every(x=>map.get(x.id).level==='avanzado'));assert.equal(score(d,bank).max,40);assert.equal(restore('{',bank),null);
  console.log('OK: 150 preguntas y cuotas; recursos; 1000 simulacros únicos; puntajes, temporizador, restauración; 6 prácticas y desafío.');
}finally{rmSync(dir,{recursive:true,force:true});}
