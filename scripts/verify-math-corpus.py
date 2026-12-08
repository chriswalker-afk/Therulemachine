"""Independent Python oracle: no JS imports or reuse of generated truth tables for evaluation."""
import hashlib, json, math, pathlib, sys
from functools import lru_cache
def require(condition, message):
    if not condition:
        raise AssertionError(message)
def read(path):
    return json.loads(pathlib.Path(path).read_text())
def digest(path):
    return hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()
def key(rule):
    return json.dumps(rule, separators=(',', ':'), ensure_ascii=False)
def same(a,b):
    # JSON type-sensitive comparison: bool is not an integer response.
    return json.dumps(a,sort_keys=True,separators=(',',':'))==json.dumps(b,sort_keys=True,separators=(',',':'))
def evaluate(rule, n):
    op=rule['op']
    if op=='even': return n%2==0
    if op=='odd': return n%2!=0
    if op=='multiple': return n%rule['k']==0
    if op=='factor': return rule['k']%n==0
    if op=='prime': return n>1 and sum(n%d==0 for d in range(1,math.isqrt(n)+1))==1
    if op=='square': return math.isqrt(n)**2==n
    if op=='cube': return any(root**3==n for root in range(1,11))
    if op=='remainder': return n%rule['k']==rule['r']
    if op=='not': return not evaluate(rule['arg'],n)
    if op=='and': return evaluate(rule['left'],n) and evaluate(rule['right'],n)
    if op=='or': return evaluate(rule['left'],n) or evaluate(rule['right'],n)
    k=rule['k']
    if op=='lt': return n<k
    if op=='le': return n<=k
    if op=='eq': return n==k
    if op=='ge': return n>=k
    if op=='gt': return n>k
    raise AssertionError('Unknown rule')
def bits(rule,domain):
    return ''.join('1' if evaluate(rule,n) else '0' for n in domain)
def expected_classes(rules,domain):
    classes={}
    unique={key(r):r for r in rules}
    for serialized in sorted(unique):
        rule=unique[serialized]
        classes.setdefault(bits(rule,domain),[]).append(rule)
    return [{'id':'c:'+b,'signature':b,'rules':classes[b]} for b in sorted(classes)]
def audit_tree(node,classes,domain,used=frozenset()):
    if 'classId' in node:
        require(set(node)=={'classId'} and len(classes)==1 and node['classId']==classes[0]['id'],'Invalid witness leaf')
        return 0,1
    require(set(node)=={'input','off','on'},'Invalid witness node')
    n=node['input']
    require(type(n) is int and n in domain and n not in used,'Repeated or out-of-domain probe')
    i=domain.index(n)
    off=[c for c in classes if c['signature'][i]=='0']
    on=[c for c in classes if c['signature'][i]=='1']
    require(off and on,'Non-separating probe')
    # Independently check minimax choice and deterministic lowest-input tie-break.
    choices=[]
    for j,value in enumerate(domain):
        z=sum(c['signature'][j]=='0' for c in classes)
        if 0<z<len(classes): choices.append((max(z,len(classes)-z),value))
    require((max(len(off),len(on)),n)==min(choices),'Noncanonical split')
    a,la=audit_tree(node['off'],off,domain,used|{n})
    b,lb=audit_tree(node['on'],on,domain,used|{n})
    return 1+max(a,b),la+lb
def seed_index(seed,count):
    x=seed & 0xffffffff
    x=((x^(x>>16))*0x7feb352d)&0xffffffff
    x=((x^(x>>15))*0x846ca68b)&0xffffffff
    return (x^(x>>16))%count
def expected_observations(classes,domain,rows):
    candidates=[c['id'] for c in classes if all((c['signature'][domain.index(r['input'])]=='1')==r['response'] for r in rows)]
    return {'status':'contradictory' if not candidates else 'identified' if len(candidates)==1 else 'underdetermined','candidateIds':candidates}
def compare(actual,proposed,values,status='different'):
    for n in values:
        a,b=evaluate(actual,n),evaluate(proposed,n)
        if a!=b: return {'status':status,'counterexample':{'input':n,'actual':a,'proposed':b}}
    return {'status':'equivalent' if status=='different' else 'consistent'}
def verify_group(g,domain,rules):
    require(g['domain']==domain,'Domain mismatch')
    classes=expected_classes(rules,domain)
    require(g['classes']==classes,'Semantic quotient mismatch')
    require(len(classes)>=2,'Trivial family')
    depth,leaves=audit_tree(g['tree'],classes,domain)
    require(depth==g['worstDepth'] and leaves==len(classes),'Witness depth or coverage mismatch')
    require(same([c['seed'] for c in g['cases']],list(range(128))),'Seed coverage mismatch')
    selected=set()
    for c in g['cases']:
        i=seed_index(c['seed'],len(classes))
        target=classes[i]
        selected.add(target['id'])
        require(c['targetId']==target['id'] and c['rule']==target['rules'][0] and type(c['budget']) is int and c['budget']==depth,'Seed/target/budget mismatch')
        rows=[];node=g['tree']
        while 'classId' not in node:
            n=node['input'];out=evaluate(c['rule'],n)
            rows.append({'input':n,'response':out})
            node=node['on'] if out else node['off']
        require(node['classId']==c['targetId'] and len(rows)<=c['budget'],'Wrong witness traversal')
        require(same(c['path'],{'rows':rows,'classId':target['id']}),'Transcript mismatch')
        require(c['empty']==expected_observations(classes,domain,[]),'Initial candidates mismatch')
        require(c['prefix']==expected_observations(classes,domain,rows[:-1]),'Prefix candidates mismatch')
        require(c['final']==expected_observations(classes,domain,rows) and c['final']['status']=='identified','Identification mismatch')
        equiv={'op':'not','arg':{'op':'not','arg':c['rule']}}
        require(same(c['equivalent'],compare(c['rule'],equiv,domain)),'Equivalent expression rejected')
        other=classes[(i+1)%len(classes)]['rules'][0]
        require(c['other']==other and same(c['different'],compare(c['rule'],other,domain)),'Counterexample mismatch')
        require(same(c['otherConsistency'],compare(c['rule'],other,[r['input'] for r in rows[:-1]],'contradicted')),'Observed consistency mismatch')
        require(c['unsupported']=={'status':'unsupported'},'Unsupported expression classified incorrectly')
    return depth,leaves,len(selected)
def main():
    root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'math-evidence')
    corpus=root/'corpus-v1.json'
    spec_path='math/profiles-v1.json'
    data,spec=read(corpus),read(spec_path)
    require(data['version']==spec['version']==1,'Wrong corpus version')
    require(data['specSha256']==digest(spec_path),'Specification hash mismatch')
    require(len(data['primitive'])==len(spec['primitive']),'Primitive coverage mismatch')
    for actual,rule in zip(data['primitive'],spec['primitive']):
        require(actual=={'rule':rule,'signature':bits(rule,range(1,1000))},'Primitive predicate mismatch')
    expected=[(d,p) for d in spec['domains'] for p in spec['profiles']]
    require([(g['domainId'],g['profileId']) for g in data['groups']]==expected,'Family matrix mismatch')
    results=[]
    for g in data['groups']:
        results.append(verify_group(g,spec['domains'][g['domainId']],spec['profiles'][g['profileId']]))
    # Negative controls: the independent verifier must actually reject corrupted evidence.
    import copy
    original=data['groups'][0]
    for mode in ('leaf','seed','signature','counterexample','budget','response-type'):
        bad=copy.deepcopy(original)
        if mode=='leaf':
            node=bad['tree']
            while 'classId' not in node: node=node['off']
            node['classId']='invalid'
        elif mode=='seed': bad['cases'][0]['seed']=999
        elif mode=='signature': bad['classes'][0]['signature']='x'
        elif mode=='counterexample': bad['cases'][0]['different']['counterexample']['input']=0
        elif mode=='budget': bad['cases'][0]['budget']=0
        else: bad['cases'][0]['path']['rows'][0]['response']=int(bad['cases'][0]['path']['rows'][0]['response'])
        try: verify_group(bad,spec['domains'][bad['domainId']],spec['profiles'][bad['profileId']])
        except AssertionError: pass
        else: raise AssertionError('Verifier accepted tampered '+mode)
    summary={'verified':True,'groups':len(results),'cases':sum(len(g['cases']) for g in data['groups']),'predicateEvaluations':len(data['primitive'])*999,'semanticClasses':sum(r[1] for r in results),'maxWitnessDepth':max(r[0] for r in results),'distinctSeedTargets':sum(r[2] for r in results),'negativeControls':6,'corpusSha256':digest(corpus)}
    generator=read(root/'generator-summary.json')
    for k in ('groups','cases','predicateEvaluations','semanticClasses','maxWitnessDepth'):
        require(generator[k]==summary[k],'Generator summary mismatch: '+k)
    require(generator['sha256']==summary['corpusSha256'],'Generator digest mismatch')
    (root/'independent-summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(json.dumps(summary,indent=2))
if __name__=='__main__':
    main()
