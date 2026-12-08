// Public, versioned first assignment. No selected target or seed is exported.
import {interval,normalize} from '../math/rules.mjs';
const option=(id,label,rule)=>Object.freeze({id,label,rule:normalize(rule)});
export const DOMAIN=interval(1,30);
export const OPTIONS=Object.freeze([
 option('even','Even numbers',{op:'even'}),
 option('multiple2','Multiples of 2',{op:'multiple',k:2}),
 option('notOdd','Not odd',{op:'not',arg:{op:'odd'}}),
 option('odd','Odd numbers',{op:'odd'}),
 option('notEven','Not even',{op:'not',arg:{op:'even'}}),
 option('multiple3','Multiples of 3',{op:'multiple',k:3}),
 option('multiple4','Multiples of 4',{op:'multiple',k:4}),
 option('multiple5','Multiples of 5',{op:'multiple',k:5}),
 option('prime','Prime numbers',{op:'prime'}),
 option('square','Square numbers',{op:'square'})
]);
export const RULES=Object.freeze(OPTIONS.map(o=>o.rule));
export const PUBLIC_FAMILY=Object.freeze(['Even numbers','Odd numbers','Multiples of 3','Multiples of 4','Multiples of 5','Prime numbers','Square numbers']);
