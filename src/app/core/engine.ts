import { Attempt, Item, Mode, Question, TopicId, TOPICS, LEVELS } from './models';
export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const a = [...items];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];}
  return a;
}
export function validateBank(bank: Question[]): void {
  if(bank.length!==150 || new Set(bank.map(q=>q.id)).size!==150) throw Error('Banco: cantidad o IDs inválidos');
  for(const q of bank) if(!q.prompt.trim()||!q.explanation.trim()||q.options.length!==6||new Set(q.options).size!==6||q.options.some(o=>!o.trim())||!Number.isInteger(q.correct)||q.correct<0||q.correct>5) throw Error('Pregunta inválida: '+q.id);
  for(const t of TOPICS) LEVELS.forEach((l,i)=>{if(bank.filter(q=>q.topic===t.id&&q.level===l).length!==3*t.quota[i]) throw Error('Cuota inválida: '+t.id+'/'+l);});
}
// Cada estrato contiene tríos de ejercicios; elegir uno por trío evita que
// variantes de la misma familia saturen un intento.
function pickGroups(pool:Question[], count:number, random:()=>number):Question[]{
  if(pool.length!==count*3)throw Error('Estrato incompleto');
  return Array.from({length:count},(_,i)=>shuffle(pool.slice(i*3,i*3+3),random)[0]);
}
export function createAttempt(bank: Question[], mode: Mode, name: string, topic?: TopicId, now=Date.now(), random=Math.random): Attempt {
  let chosen: Question[]=[];
  if(mode==='simulacro') for(const t of TOPICS) LEVELS.forEach((l,i)=>chosen.push(...pickGroups(bank.filter(q=>q.topic===t.id&&q.level===l),t.quota[i],random)));
  else if(mode==='practica'){ if(!TOPICS.some(t=>t.id===topic)) throw Error('Selecciona un capítulo'); chosen=shuffle(bank.filter(q=>q.topic===topic),random).slice(0,15); }
  else for(const t of TOPICS) chosen.push(...pickGroups(bank.filter(q=>q.topic===t.id&&q.level==='avanzado'),t.quota[2],random));
  if(chosen.length!==(mode==='simulacro'?50:mode==='practica'?15:20)) throw Error('Banco insuficiente');
  const items: Item[]=shuffle(chosen,random).map(q=>({id:q.id,order:shuffle([0,1,2,3,4,5],random)}));
  return {version:1,id:globalThis.crypto?.randomUUID?.()??`${now}-${random()}`,name:name.trim(),mode,topic,items,answers:{},flags:[],index:0,startedAt:now,deadline:mode==='practica'?null:now+(mode==='simulacro'?75:40)*60000,finishedAt:null};
}
export function score(a:Attempt, bank: Question[]){
  const map=new Map(bank.map(q=>[q.id,q]));
  const rows=TOPICS.map(t=>({id:t.id,name:t.name,color:t.color,total:0,correct:0}));
  let correct=0,wrong=0,blank=0;
  for(const i of a.items){const q=map.get(i.id)!;const row=rows.find(r=>r.id===q.topic)!;row.total++;const x=a.answers[i.id];if(x===undefined)blank++;else if(x===q.correct){correct++;row.correct++;}else wrong++;}
  return {correct,wrong,blank,points:correct*2,max:a.items.length*2,rows:rows.filter(r=>r.total)};
}
export function remaining(a:Attempt, now=Date.now()): number|null {return a.deadline===null?null:Math.max(0,Math.ceil((a.deadline-now)/1000));}
export function finish(a:Attempt, now=Date.now()): Attempt {return a.finishedAt!==null?a:{...a,finishedAt:a.deadline===null?now:Math.min(now,a.deadline)};}
export function restore(raw:string|null, bank:Question[]): Attempt|null {
  if(!raw)return null;
  try{const a=JSON.parse(raw) as Attempt; const ids=new Set(bank.map(q=>q.id));
    if(a.version!==1||typeof a.id!=='string'||typeof a.name!=='string'||!['simulacro','practica','desafio'].includes(a.mode)||!Array.isArray(a.items)||a.items.length!==(a.mode==='simulacro'?50:a.mode==='practica'?15:20)||!Number.isInteger(a.index)||a.index<0||a.index>=a.items.length||!a.answers||typeof a.answers!=='object'||!Array.isArray(a.flags)||!Number.isFinite(a.startedAt)||(a.deadline!==null&&!Number.isFinite(a.deadline))||(a.finishedAt!==null&&!Number.isFinite(a.finishedAt))) return null;
    const seen=new Set(a.items.map(i=>i.id));if(seen.size!==a.items.length||a.items.some(i=>!ids.has(i.id)||!Array.isArray(i.order)||i.order.length!==6||new Set(i.order).size!==6||i.order.some(n=>!Number.isInteger(n)||n<0||n>5)))return null;
    if(Object.entries(a.answers).some(([k,v])=>!seen.has(k)||!Number.isInteger(v)||v<0||v>5)||a.flags.some(f=>!seen.has(f)))return null;
    return a;
  }catch{return null;}
}
