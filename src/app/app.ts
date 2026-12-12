import { Component, computed, signal, OnDestroy } from '@angular/core';
import { Attempt, Mode, Question, TopicId, TOPICS, LABELS } from './core/models';
import { createAttempt, validateBank, score, remaining, finish, restore } from './core/engine';
import { MathRenderer } from './shared/math';
import questions from './data/questions.json';
const BANK=questions as Question[];
const KEY='com99-attempt-v1';
@Component({selector:'app-root',imports:[MathRenderer],templateUrl:'./app.html'})
export class App implements OnDestroy {
  readonly topics=TOPICS; readonly labels=LABELS; readonly bank=BANK;
  readonly map=new Map(BANK.map(q=>[q.id,q]));
  readonly letters=['a','b','c','d','e','f'];
  readonly modes=[{id:'simulacro' as const,icon:'▤',color:'#2458d3',desc:'50 preguntas · 75 minutos · 100 puntos',detail:'Simula una evaluación integral de los seis capítulos.'},{id:'practica' as const,icon:'▧',color:'#15803d',desc:'15 preguntas · Sin límite de tiempo',detail:'Elige un capítulo y recibe retroalimentación inmediata.'},{id:'desafio' as const,icon:'✦',color:'#7e22ce',desc:'20 preguntas · 40 minutos · 40 puntos',detail:'Solo preguntas avanzadas de todos los capítulos.'}];
  readonly page=signal<'home'|'instructions'|'exam'|'results'>('home');
  readonly mode=signal<Mode>('simulacro'); readonly topic=signal<TopicId>('ms-dos'); readonly name=signal('');
  readonly attempt=signal<Attempt|null>(null); readonly now=signal(Date.now()); readonly dark=signal(false);
  readonly confirm=signal<'finish'|'replace'|null>(null); readonly review=signal(false); readonly filter=signal<'all'|'wrong'|'blank'>('all'); readonly notice=signal('');
  readonly current=computed(()=>{const a=this.attempt();return a?this.map.get(a.items[a.index].id)!:null;});
  readonly selected=computed(()=>{const a=this.attempt();return a?a.answers[a.items[a.index].id]:undefined;});
  readonly result=computed(()=>{const a=this.attempt();return a?score(a,BANK):null;});
  readonly timeLeft=computed(()=>{const a=this.attempt();return a?remaining(a,this.now()):null;});
  readonly answered=computed(()=>{const a=this.attempt();return a?Object.keys(a.answers).length:0;});
  readonly clock=computed(()=>{const n=this.timeLeft();return n===null?'Sin límite':`${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`;});
  readonly reviewItems=computed(()=>{const a=this.attempt(); if(!a)return [];return a.items.map((item,index)=>({item,index,q:this.map.get(item.id)!,answer:a.answers[item.id]})).filter(r=>this.filter()==='all'||(this.filter()==='wrong'?r.answer!==undefined&&r.answer!==r.q.correct:r.answer===undefined));});
  private timer:ReturnType<typeof setInterval>;
  constructor(){validateBank(BANK);try{this.dark.set(localStorage.getItem('com99-theme')==='dark');const a=restore(localStorage.getItem(KEY),BANK);if(a){this.attempt.set(a);this.name.set(a.name);if(a.finishedAt===null&&remaining(a)===0)this.submit(false);}}catch{this.notice.set('El almacenamiento local no está disponible. El progreso se conservará solo mientras esta pestaña permanezca abierta.');}document.documentElement.classList.toggle('dark',this.dark());this.timer=setInterval(()=>{this.now.set(Date.now());const a=this.attempt();if(a&&a.finishedAt===null&&remaining(a)===0)this.submit(this.page()==='exam');},500);}
  ngOnDestroy(){clearInterval(this.timer);}
  getTopic(id:TopicId){return TOPICS.find(t=>t.id===id)!;}
  count(t:typeof TOPICS[number]){return t.quota.reduce((a:number,b:number)=>a+b,0);}
  go(p:'home'|'instructions'|'exam'|'results'){this.page.set(p);this.confirm.set(null);window.scrollTo({top:0,behavior:'instant'});}
  choose(m:Mode,t?:TopicId){this.mode.set(m);if(t)this.topic.set(t);this.go('instructions');}
  toggleTheme(){this.dark.update(x=>!x);document.documentElement.classList.toggle('dark',this.dark());try{localStorage.setItem('com99-theme',this.dark()?'dark':'light');}catch{/* optional */}}
  persist(a:Attempt){this.attempt.set(a);try{localStorage.setItem(KEY,JSON.stringify(a));}catch{this.notice.set('No se pudo guardar el progreso en el navegador.');}}
  start(){if(!this.name().trim())return;const a=this.attempt();if(a&&a.finishedAt===null){this.confirm.set('replace');return;}this.newAttempt();}
  newAttempt(){this.now.set(Date.now());this.persist(createAttempt(BANK,this.mode(),this.name(),this.mode()==='practica'?this.topic():undefined));this.review.set(false);this.filter.set('all');this.go('exam');}
  resume(){const a=this.attempt();if(!a)return;if(a.finishedAt===null&&remaining(a)===0)this.submit(false);this.go(this.attempt()?.finishedAt===null?'exam':'results');}
  active(){const a=this.attempt();if(!a||a.finishedAt!==null)return null;if(remaining(a)===0){this.submit(true);return null;}return a;}
  answer(n:number){const a=this.active();if(!a)return;const id=a.items[a.index].id;this.persist({...a,answers:{...a.answers,[id]:n}});}
  clear(){const a=this.active();if(!a)return;const answers={...a.answers};delete answers[a.items[a.index].id];this.persist({...a,answers});}
  flag(){const a=this.active();if(!a)return;const id=a.items[a.index].id;this.persist({...a,flags:a.flags.includes(id)?a.flags.filter(f=>f!==id):[...a.flags,id]});}
  move(i:number){const a=this.active();if(!a||i<0||i>=a.items.length)return;this.persist({...a,index:i});window.scrollTo({top:0,behavior:'instant'});}
  submit(show=true){const a=this.attempt();if(!a)return;this.persist(finish(a));this.review.set(false);this.filter.set('all');this.confirm.set(null);if(show)this.go('results');}
  status(a:Attempt,id:string,i:number){return i===a.index?'current':a.flags.includes(id)?'flagged':a.answers[id]!==undefined?'answered':'pending';}
  elapsed(a:Attempt){const s=Math.max(0,Math.floor(((a.finishedAt??Date.now())-a.startedAt)/1000));return `${Math.floor(s/60)} min ${s%60} s`;}
  letter(a:Attempt,id:string,n:number){return this.letters[a.items.find(i=>i.id===id)!.order.indexOf(n)];}
  print(){window.print();}
}
