import type { State, Nutrition, Food, MealName } from './types';
export const KEY = 'nutrify-ai-v1';
export const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export const MEALS: MealName[] = ['Śniadanie','Drugie śniadanie','Obiad','Podwieczorek','Kolacja','Przekąski'];
export const EMPTY: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
export const initialState: State = { profile:{name:'',age:'',sex:'female',height:'',weight:'',activity:1.45,goal:'healthy',theme:'light'},entries:[],water:[],measures:[],favorites:[],recipes:[],history:[],onboarding:false };
export function readState():State { try { const s=localStorage.getItem(KEY); return s?{...initialState,...JSON.parse(s)}:initialState; } catch { return initialState; } }
export function sum(items: Nutrition[]):Nutrition { return items.reduce((a,b)=>({kcal:a.kcal+b.kcal,protein:a.protein+b.protein,carbs:a.carbs+b.carbs,fat:a.fat+b.fat}),{...EMPTY}); }
export function scale(food:Food, amount:number):Nutrition { const m=amount/100; return {kcal:food.kcal*m,protein:food.protein*m,carbs:food.carbs*m,fat:food.fat*m}; }
export function uid(){return crypto.randomUUID?.()??Math.random().toString(36).slice(2)}
export function perServing(n:Nutrition, servings:number):Nutrition {return {kcal:n.kcal/servings,protein:n.protein/servings,carbs:n.carbs/servings,fat:n.fat/servings}}
export function energy(p:State['profile']):{kcal:number|null;message?:string; bmr?:number} { const age=Number(p.age), weight=Number(p.weight), height=Number(p.height); if(!age||!weight||!height)return {kcal:null}; if(age<18)return {kcal:null,message:'Dla osób poniżej 18 lat nie wyznaczamy limitu kalorii. Indywidualne potrzeby omów z opiekunem i specjalistą.'}; const offset=p.sex==='female'?-161:p.sex==='male'?5:-78; const bmr=10*weight+6.25*height-5*age+offset; const adjust=p.goal==='maintain'?1:p.goal==='active'?1.1:1; return {kcal:Math.round(bmr*p.activity*adjust),bmr:Math.round(bmr)}; }
export function dayKey(date:string){return new Date(date+'T12:00:00').toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long'});}
