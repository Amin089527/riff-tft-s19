import {advance} from '../lib/refresh.mjs';
const state=await advance();
console.log({error:state.error,patch:state.board?.patch,decks:state.board?.decks?.length,gear:Object.keys(state.gear||{}).length,gearError:state.gearError});
if(!state.board||!Object.keys(state.gear||{}).length)process.exitCode=1;

