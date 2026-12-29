import {special,specialIds} from '../lib/equipment.mjs';
import {access,readFile} from 'node:fs/promises';
import {roster,recipes} from '../lib/catalog.mjs';
import {runInNewContext} from 'node:vm';
const text=async name=>readFile('public/'+name,'utf8');
const [r,m]=await Promise.all(['roster.js','meta.js'].map(text));
const {CHAMPS,GEAR,RECIPES,ITEM_ART}=runInNewContext(r+'\n'+m+'\n;({CHAMPS,GEAR,RECIPES,ITEM_ART})');
if(roster.length!==94||CHAMPS.length!==roster.length||Object.keys(RECIPES).length!==36||JSON.stringify(RECIPES)!==JSON.stringify(recipes))throw Error('Unexpected catalog');
if(Object.keys(specialIds).length!==68||Object.keys(special).length!==68)throw Error('Incomplete special catalog');
for(const [name,item] of Object.entries(special)){
  if(Object.hasOwn(recipes,name)||item.parts.length||!item.effect||!item.en||!/^DA_\w+$/.test(item.id))throw Error('Invalid special item');
  if(item.kind==='radiant'?(!Object.hasOwn(recipes,item.base)||!item.id.endsWith('Radiant')):!item.id.includes('_Artifact_'))throw Error('Unknown special type');
}
for(const hero of roster){
 if(!CHAMPS.some(c=>c.name===hero.name&&c.key===hero.key)||!GEAR[hero.name])throw Error('Hero mismatch');
 await access('public/portraits/'+hero.key+'.webp');
}
for(const id of Object.values(ITEM_ART))await access('public/items/'+id);
for(const name of ['index.html','app.js','live.js','live.css','pairs.js','pairs.css','plans.js','plans.css','formation.js','formation.css','solver.js','style.css','tools.css','hero.png','logo.svg'])await access('public/'+name);
for(const name of ['aug-silver.js','aug-gold.js','aug-prism.js','augments.js','augments.css'])await access('public/'+name);
console.log('Validated',roster.length,'heroes and',Object.keys(ITEM_ART).length,'item images.');

