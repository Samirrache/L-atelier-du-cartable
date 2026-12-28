"""Oracle indépendant. node scripts/data-cycle.mjs --oracle | python3 scripts/check-data-cycle.py"""
from collections import Counter
from fractions import Fraction
from itertools import product
from math import atan2, isclose, tau
import json
import re
import sys


def compare(a,b):
    return '<' if a<b else '>' if a>b else '='


def yes(value):
    return 'oui' if value else 'non'


def counted(answer,favorable,total):
    unit='chance' if favorable==1 else 'chances'
    return answer == f'{favorable} {unit} sur {total}'


def moves(answer):
    return [word.strip() for word in answer.split(';')]


def walk(start, sequence, blocked=()):
    # Implémentation de référence sur coordonnées ligne/colonne.
    row,col=divmod(start-1,4)
    for command in sequence:
        dr,dc={'N':(-1,0),'S':(1,0),'E':(0,1),'O':(0,-1)}[command]
        row,col=row+dr,col+dc
        if not (0<=row<4 and 0<=col<4) or row*4+col+1 in blocked:
            return None
    return row*4+col+1


def verify(model,data,answer):
    match model,data:
        case 'table',[rows,i,col,'read']:
            return int(answer)==rows[i][col]
        case 'table',[rows,i,j,'sum']:
            return int(answer)==rows[i][1]+rows[j][1]
        case 'table',[rows,i,j,'gap']:
            return int(answer)==abs(sum(rows[i][1:])-sum(rows[j][1:]))
        case 'chart',[values,i,j,kind]:
            return int(answer)==(values[i] if kind=='read' else abs(values[i]-values[j]))
        case 'pie',[counts,i,j,total]:
            expected=Fraction(counts[i]+(counts[j] if j is not None else 0),sum(counts))*total
            return int(answer)==expected
        case 'tally',[observations,selected,kind]:
            count=Counter(observations)
            totals=[count[color] for color in ('bleu','jaune','rouge')]
            return int(answer)==totals[selected] if kind=='one' else list(map(int,moves(answer)))==totals
        case 'survey',[choices,good,'plan']:
            candidate=choices['ABC'.index(answer)]
            return candidate==good and 'même unité' in candidate and 'sans regarder' in candidate
        case 'survey',[rows,value,_, 'record']:
            return int(answer)==value and rows[1]==['B',None]
        case 'filter',[rows,target,above,leaves]:
            expected=[label for label,height,*count in rows
                      if (height>target)==above and (not leaves or count[0]>=leaves)]
            return sorted(moves(answer))==sorted(expected or ['aucun'])
        case 'random',[swapped,uncertain,certain]:
            return answer==('B' if swapped else 'A') and uncertain!=certain
        case 'outcomes',[names,counts]:
            expected=[name for name,count in zip(names,counts,strict=True) if count]
            return sorted(moves(answer))==sorted(expected)
        case 'outcomes',[faces,rule,threshold]:
            expected=[str(n) for n in faces if (n%2==0 if rule=='pair' else n>threshold)]
            return sorted(moves(answer))==sorted(expected or ['aucun'])
        case 'likelihood',[a,b,'equal']:
            return answer==yes(Fraction(a,a+b)==Fraction(b,a+b))
        case 'likelihood',[a,b,'word']:
            words={0:'impossible',Fraction(1,2):'une chance sur deux',1:'certain'}
            p=Fraction(a,b)
            return answer==words.get(p,'peu probable' if p<Fraction(1,2) else 'probable')
        case 'likelihood',[a,b,'sign']:
            return answer==compare(Fraction(a,a+b),Fraction(b,a+b))
        case 'likelihood',[a,b,'color']:
            return answer=={'<':'jaune','>':'bleu','=':'égalité'}[compare(a,b)]
        case 'chances',[faces,threshold,above,grade]:
            favorable=sum((v>threshold)==above for v in faces)
            return Fraction(answer)==Fraction(favorable,len(faces)) if grade=='6e' else counted(answer,favorable,len(faces))
        case 'twice',[_times,_result,'independence']:
            return answer=='non'
        case 'twice',[codes,event,selected]:
            pairs=list(product(codes,repeat=2))
            if event=='second':
                favorable=sum(y==selected for _,y in pairs)
            else:
                favorable=sum((x==y)==(event=='same') for x,y in pairs)
            return counted(answer,favorable,len(pairs))
        case 'bounds',[candidate]:
            return answer==yes(0<=Fraction(candidate.replace(',','.'))<=1)
        case 'frequency',[total,sides,observed]:
            assert 0<=observed<=total
            return answer==compare(Fraction(observed,total),Fraction(1,sides))
        case 'instruction',[options,target]:
            return options['ABC'.index(answer)]==target and re.fullmatch('[NESO]',target) is not None
        case 'trace',[start,sequence]:
            return int(answer)==walk(start,sequence)
        case 'repeat',[start,block,times]:
            actual=moves(answer)
            return actual==block*times and walk(start,actual) is not None
        case 'path',[start,end,length,blocked]:
            assert 1<=length<=8 and start not in blocked and end not in blocked
            # Vérifie aussi l’existence de chemins équivalents, hors du corrigé d’exemple.
            alternatives=sum(walk(start,p,blocked)==end for p in product('NESO',repeat=length))
            return alternatives>=2 and len(moves(answer))==length and walk(start,moves(answer),blocked)==end
        case _:
            raise ValueError((model,data))


def verify_figure(figure,image):
    kind,*values=figure
    text=[item['value'] for item in image['items'] if 'value' in item]
    segments=[item for item in image['items'] if 'x2' in item]
    if kind=='c3data-table':
        headers,rows=values
        assert text==headers+[str(value) if value is not None else '?' for row in rows for value in row]
        assert len(segments)==len(headers)+len(rows)+3
    elif kind=='c3data-chart':
        form,categories,amounts,step,unit=values
        assert text==[str(i*step) for i in range(6)]+[unit]+categories
        assert all(0<=v<=5*step for v in amounts)
        for i,value in enumerate(amounts):
            x=76+61*i
            expected=108-15*Fraction(value,step)
            if form=='barres':
                assert any(line['x']==x-11 and line['x2']==x+11 and line['y']==line['y2']==expected for line in segments)
                assert any(line['x']==x+11 and line['x2']==x+11 and line['y']==expected and line['y2']==108 for line in segments)
            else:
                assert any(line['x']==x-2 and line['x2']==x+2 and line['y']==line['y2']==expected for line in segments)
                if i>0 and form=='courbe':
                    previous=108-15*Fraction(amounts[i-1],step)
                    assert any(line['x']==x-61 and line['x2']==x and line['y']==previous and line['y2']==expected for line in segments)
    elif kind=='c3data-pie':
        counts,labels=values
        total=sum(counts)
        assert text==labels
        assert len(segments)==96+total+len(counts)
        arcs=[]
        for line in segments[-len(counts):]:
            assert line['x']==150 and line['y']==66
            radians=atan2(line['x2']-150,66-line['y2'])
            arcs.append(radians/tau%1)
        limits=arcs+[1]
        assert all(isclose(v-u,Fraction(n,total),abs_tol=1e-10) for u,v,n in zip(limits[:-1],limits[1:],counts,strict=True))
    elif kind=='c3data-grid':
        start,end,blocked=values
        expected=[]
        for cell in range(1,17):
            expected.append(str(cell))
            if cell==start:
                expected.append('D')
            if cell==end:
                expected.append('A')
            if cell in blocked:
                expected.append('X')
        assert text==expected and len(segments)==64
    else:
        raise ValueError(kind)


counts=Counter()
figures=0
for line in sys.stdin:
    row=json.loads(line)
    grade,level,model,answer,document=(row.get(k) for k in ('grade','level','model','answer','figure'))
    try:
        assert verify(model,row['input'],answer)
        if document:
            verify_figure(document,row['image'])
            figures+=1
    except (AssertionError, KeyError, ValueError):
        print({key:value for key,value in row.items() if key!='image'},file=sys.stderr)
        raise
    counts[grade,model,level]+=1
assert len({m for _,m,_ in counts})==17
assert {g for g,_,_ in counts}=={'CM1','CM2','6e'}
print(sum(counts.values()),'réponses,',figures,'figures et les chemins équivalents des',sum(
    count for (_,model,_),count in counts.items() if model=='path'),'exercices de production contrôlés.')
