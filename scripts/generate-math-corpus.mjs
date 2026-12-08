import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {compile,interval,verify} from '../math/rules.mjs';
import {family,witness,generate,follow,observations,consistency} from '../math/classification.mjs';
const raw=readFileSync('math/profiles-v1.json'),spec=JSON.parse(raw),groups=[];
const dAll=interval(1,999);
const primitive=spec.primitive.map(rule=>({rule,signature:compile(rule,dAll).signature}));
for(const [domainId,values] of Object.entries(spec.domains))for(const [profileId,rules] of Object.entries(spec.profiles)){
 const f=family(values,rules),w=witness(f),cases=[];
 for(let seed=0;seed<128;seed++){
  const m=generate({values,rules,seed}),path=follow(m),equiv={op:'not',arg:{op:'not',arg:m.rule}};
  const other=m.classes[(m.classes.findIndex(c=>c.id===m.targetId)+1)%m.classes.length].rules[0];
  const prefix=path.rows.slice(0,-1);
  cases.push({seed,targetId:m.targetId,rule:m.rule,budget:m.budget,path,empty:observations(m,[]),prefix:observations(m,prefix),final:observations(m,path.rows),equivalent:verify(m.rule,equiv,values),different:verify(m.rule,other,values),other,otherConsistency:consistency(other,values,prefix),unsupported:verify(m.rule,{op:'unknown'},values)});
 }
 groups.push({domainId,profileId,domain:f.domain,classes:f.classes,tree:w.tree,worstDepth:w.depth,cases});
}
const out={version:1,specSha256:createHash('sha256').update(raw).digest('hex'),primitive,groups};
mkdirSync('math-evidence',{recursive:true});
const bytes=JSON.stringify(out)+'\n';writeFileSync('math-evidence/corpus-v1.json',bytes);
const summary={version:1,groups:groups.length,cases:groups.reduce((s,g)=>s+g.cases.length,0),predicateEvaluations:primitive.length*999,semanticClasses:groups.reduce((s,g)=>s+g.classes.length,0),maxWitnessDepth:Math.max(...groups.map(g=>g.worstDepth)),sha256:createHash('sha256').update(bytes).digest('hex')};
writeFileSync('math-evidence/generator-summary.json',JSON.stringify(summary,null,2)+'\n');console.log(summary);
