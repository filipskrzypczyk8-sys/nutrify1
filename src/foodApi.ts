import type { Food } from './types';
const num=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?v:0;
export async function lookupBarcode(code:string):Promise<Food|null>{
 const cached=localStorage.getItem('nutrify-off-'+code); if(cached){try{return JSON.parse(cached)}catch{}}
 const res=await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,image_front_url,nutriments,ingredients_text`);
 if(!res.ok) throw new Error('Nie udało się połączyć z Open Food Facts. Spróbuj ponownie.');
 const json=await res.json(); if(json.status!==1||!json.product)return null; const p=json.product, n=p.nutriments??{};
 const food:Food={id:'off-'+code,name:p.product_name||'Produkt bez nazwy',brand:p.brands||undefined,image:p.image_front_url||undefined,barcode:code,ingredients:p.ingredients_text||undefined,kcal:num(n['energy-kcal_100g']??n['energy-kcal_value']),protein:num(n.proteins_100g),carbs:num(n.carbohydrates_100g),fat:num(n.fat_100g),amount:100,unit:'g',source:'Open Food Facts'};
 localStorage.setItem('nutrify-off-'+code,JSON.stringify(food));return food;
}
export async function searchFood(query:string):Promise<Food[]>{const res=await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=8&fields=code,product_name,brands,image_front_url,nutriments,ingredients_text`); if(!res.ok)throw new Error('Nie udało się wyszukać produktu.'); const j=await res.json(); return (j.products||[]).filter((p:any)=>p.product_name).map((p:any)=>({id:'off-'+p.code,name:p.product_name,brand:p.brands,image:p.image_front_url,barcode:p.code,ingredients:p.ingredients_text,kcal:num(p.nutriments?.['energy-kcal_100g']??p.nutriments?.['energy-kcal_value']),protein:num(p.nutriments?.proteins_100g),carbs:num(p.nutriments?.carbohydrates_100g),fat:num(p.nutriments?.fat_100g),amount:100,unit:'g',source:'Open Food Facts'}));}
