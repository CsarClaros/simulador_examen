export type TopicId = 'ms-dos'|'linux'|'excel'|'latex'|'html'|'internet';
export type Level = 'fundamental'|'intermedio'|'avanzado';
export type Mode = 'simulacro'|'practica'|'desafio';
export interface Stimulus { kind: 'code'|'math'|'image'|'table'; value?: string; alt?: string; rows?: string[][]; }
export interface Question { id: string; topic: TopicId; level: Level; prompt: string; options: string[]; correct: number; explanation: string; stimulus?: Stimulus; }
export interface Item { id: string; order: number[]; }
export interface Attempt { version: 1; id: string; name: string; mode: Mode; topic?: TopicId; items: Item[]; answers: Record<string,number>; flags: string[]; index: number; startedAt: number; deadline: number|null; finishedAt: number|null; }
export const TOPICS = [
  {id:'ms-dos', name:'MS-DOS', description:'Archivos, comandos y directorios', color:'#2563eb', icon:'terminal', quota:[2,3,3]},
  {id:'linux', name:'Linux', description:'Terminal, permisos y tuberías', color:'#c2410c', icon:'linux', quota:[2,3,4]},
  {id:'excel', name:'Microsoft Excel', description:'Funciones, referencias y lógica', color:'#15803d', icon:'sheet', quota:[1,4,4]},
  {id:'latex', name:'LaTeX', description:'Documentos y notación matemática', color:'#7e22ce', icon:'sigma', quota:[2,3,3]},
  {id:'html', name:'HTML', description:'Código, listas y tablas', color:'#be185d', icon:'code', quota:[1,4,5]},
  {id:'internet', name:'Servicios de Internet', description:'Redes, protocolos y seguridad', color:'#0e7490', icon:'globe', quota:[2,3,1]}
] as const;
export const LEVELS: Level[] = ['fundamental','intermedio','avanzado'];
export const LABELS: Record<Mode,string> = {simulacro:'Simulacro de admisión',practica:'Práctica por capítulos',desafio:'Desafío avanzado'};
