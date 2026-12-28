import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {recipes} from './catalog.mjs';

// Only the checked-in display catalog is loaded here. Remote data is never executed.
const source=readFileSync(new URL('../public/special.js',import.meta.url),'utf8');
export const special=runInNewContext(source+'\n;SPECIAL_ITEMS');
export const specialIds=Object.fromEntries(Object.entries(special).map(([name,r])=>[r.id,name]));
export const isEquipment=name=>Object.hasOwn(recipes,name)||Object.hasOwn(special,name);
export const randomGear=n=>n==='竊賊手套'||n==='聖光竊賊手套';
export const illegalCombo=items=>items.some((n,i)=>randomGear(n)||(special[n]?.unique&&items.indexOf(n)!==i));
