"""Oracle indépendant. Depuis v2 : node scripts/space-cycle3.mjs --oracle | python3 scripts/check-space-cycle3.py"""
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
from math import acos, degrees, hypot, isclose
import json
import re
import sys

METRIC={
    'km':10**6,'hm':10**5,'dam':10**4,'m':1000,'dm':100,'cm':10,'mm':1,
    't':10**9,'kg':10**6,'hg':10**5,'dag':10**4,'g':1000,'dg':100,'cg':10,'mg':1,
    'hL':10**5,'daL':10**4,'L':1000,'dL':100,'cL':10,'mL':1,
}


def n(value):
    return Fraction(''.join(str(value).split()).replace(',','.'))


def relation(a,b):
    return '<' if a<b else '>' if a>b else '='


def yes(flag):
    return 'oui' if flag else 'non'


def clock_value(value, seconds):
    h,m,*tail=map(int,re.findall(r'\d+',value))
    return 3600*h+60*m+tail[0] if seconds else 60*h+m


def fold_cube(cells):
    """A valid connected six-square net has six distinct face normals."""
    initial=((1,0,0),(0,1,0),(0,0,1))
    frames={cells[0]:initial}
    pending=list(frames)
    negate=lambda v:tuple(-x for x in v)
    while pending:
        x,y=pending.pop()
        u,v,w=frames[x,y]
        neighbours={
            (x+1,y):(negate(w),v,u), (x-1,y):(w,v,negate(u)),
            (x,y+1):(u,negate(w),v), (x,y-1):(u,w,negate(v)),
        }
        for cell,frame in neighbours.items():
            if cell not in cells:
                continue
            if cell in frames:
                if frames[cell]!=frame:
                    return False
            else:
                frames[cell]=frame
                pending.append(cell)
    return len(frames)==len({basis[2] for basis in frames.values()})==6


def vector(segment):
    return segment['x2']-segment['x'],segment['y2']-segment['y']


def angle(u,v):
    dot=u[0]*v[0]+u[1]*v[1]
    return degrees(acos(max(-1,min(1,dot/(hypot(*u)*hypot(*v))))))


def verify_figure(figure,image,args):
    segments=[item for item in image['items'] if 'x2' in item]
    kind,*values=figure
    if kind=='m3-contour':
        points,cotes,_=values
        lengths=[hypot(x-u,y-v) for (x,y),(u,v) in zip(points,points[1:]+points[:1])]
        scale=hypot(*vector(segments[0]))/lengths[0]
        assert all(isclose(hypot(*vector(s)),scale*l) for s,l in zip(segments,lengths,strict=True))
        assert all(n(label)==Fraction(length)/args[1] for label,length in zip(cotes,lengths,strict=True))
    elif kind=='m3-paving':
        cells=sum(len({(x,y) for x in range(w) for y in range(h)}-
                      {(x,y) for x in range(w-cw,w) for y in range(ch)}) for w,h,cw,ch in values[0])
        assert len(segments)==4*cells
        assert all(isclose(hypot(*vector(s)),10) for s in segments)
    elif kind=='m3-clocks':
        faces=values[0]
        spread=len(segments)//len(faces)
        assert len(segments)%len(faces)==0
        for i,(h,m,s) in enumerate(faces):
            count=2 if s is None else 3
            hands=segments[(i+1)*spread-count:(i+1)*spread]
            second=s or 0
            expected=[30*h+m/2+second/120,6*m+second/10]+([6*s] if count==3 else [])
            for hand,direction in zip(hands,expected,strict=True):
                dx,dy=vector(hand)
                from math import atan2
                actual=(degrees(atan2(dx,-dy))+360)%360
                assert isclose(((actual-direction+180)%360)-180,0,abs_tol=1e-7)
    elif kind=='m3-openings':
        openings,_=values
        for i,(deg,_,_) in enumerate(openings):
            a,b=map(vector,segments[18*i:18*i+2])
            assert isclose(angle((-a[0],-a[1]),b),deg,abs_tol=1e-7)
    elif kind=='m3-protractor':
        assert isclose(angle(*map(vector,segments[-2:])),values[0],abs_tol=1e-7)
    elif kind=='m3-lines':
        a,b=map(vector,segments)
        cross=a[0]*b[1]-a[1]*b[0]
        dot=a[0]*b[0]+a[1]*b[1]
        assert (cross==0)==(values[0]==values[1])
        assert (dot==0)==(set(values)=={0,2})
    elif kind=='m3-polygon':
        family=values[0]
        sides=[vector(s) for s in segments]
        lengths=[hypot(*s) for s in sides]
        right=sum(isclose(angle(u,v),90,abs_tol=1e-7) for u,v in zip(sides,sides[1:]+sides[:1]))
        parallels=sum(isclose(sides[i][0]*sides[i+2][1],sides[i][1]*sides[i+2][0],abs_tol=1e-7)
                      for i in range(2)) if len(sides)==4 else 0
        count={'carré':4,'rectangle':4,'losange':4,'triangle':3,'triangle rectangle':3,'triangle isocèle':3,
               'triangle équilatéral':3,'quadrilatère':4,'trapèze':4,'trapèze rectangle':4,'pentagone':5,'hexagone':6}
        assert len(sides)==count[family]
        if family in ('carré','losange','triangle équilatéral'):
            assert all(isclose(x,lengths[0]) for x in lengths)
        if family=='triangle isocèle':
            assert len({round(x,7) for x in lengths})==2
        if family in ('carré','rectangle','trapèze rectangle','triangle rectangle'):
            assert right=={'carré':4,'rectangle':4,'trapèze rectangle':2,'triangle rectangle':1}[family]
        if family in ('trapèze','trapèze rectangle','quadrilatère'):
            assert parallels==int(family!='quadrilatère')
    elif kind=='m3-net':
        assert len(segments)==24
        coords=[(int((s['x']-93)/25),int((s['y']-24)/25)) for s in segments[::4]]
        assert fold_cube(coords)==(values[0]<2)
    elif kind=='m3-boxnet':
        assert len(segments)==24
        w,h,d=values[0]
        sizes=[(abs(vector(segments[i])[0])/8,abs(vector(segments[i+1])[1])/8) for i in range(0,24,4)]
        assert Counter(sizes)==Counter([(w,h)]*2+[(d,h)]*2+[(w,d)]*2)
    elif kind=='m3-reflect':
        axis,x,y=values
        assert len(segments)==17
        px,py=segments[-2]['x']+5,segments[-1]['y']+5
        assert (px,py)==(93+16*x,113-16*y)
        assert vector(segments[-3]) in [(0,-96),(96,0),(96,-96)]
        assert vector(segments[-3])==[(0,-96),(96,0),(96,-96)][axis]
    elif kind=='stacks':
        assert len(segments)==4*sum(values[0])


def verify(model,v,a,figure):
    match model,v:
        case 'convert',[count,scale,_,source,dest]:
            return n(a)*METRIC[dest]==Fraction(count,scale)*METRIC[source]
        case 'compareUnits',[count,scale,_,source,dest,right]:
            return a==relation(Fraction(count,scale)*METRIC[source],n(right)*METRIC[dest])
        case 'benchmarks',[where,_,good,bad]:
            assert good!=bad
            return a=='AB'[where]
        case 'measureSegment',[start,end]:
            return n(a)==end-start and figure[1:3]==[start,end]
        case 'perimeter',[w,h,'rect']:
            return n(a)==2*w+2*h
        case 'perimeter',[coords,scale,_]:
            return n(a)==Fraction(sum(abs(x-u)+abs(y-v) for (x,y),(u,v) in zip(coords,coords[1:]+coords[:1])),scale)
        case 'diskPerimeter',[_, 'double']:
            return n(a)==2
        case 'diskPerimeter',[size,radius,rounded]:
            perimeter=Decimal('3.14')*size*(2 if radius else 1)
            return n(a)==Fraction(perimeter.quantize(Decimal('.1'),rounding=ROUND_HALF_UP) if rounded else perimeter)
        case 'gridArea',[w,h,'rect']:
            return n(a)==w*h
        case 'gridArea',[shapes,kind]:
            sizes=[sum(not(x>=w-cw and y<ch) for x in range(w) for y in range(h)) for w,h,cw,ch in shapes]
            return a==relation(*sizes) if kind=='compare' else n(a)==sizes[0]
        case 'areaUnits',[value,scale,source,dest]:
            units=[1,10,100]
            return n(a)*units[dest]**2==Fraction(value,scale)*units[source]**2
        case 'timeUnits',[count,'quarters']:
            return n(a)==Fraction(count,4)*60
        case 'timeUnits',[days,extra,'calendar-extra']:
            return n(a)==days+extra
        case 'timeUnits',[count,_, 'calendar']:
            return n(a)==count and count in (100,1000)
        case 'timeUnits',[h,m,'decimal']:
            return n(a)==h+Fraction(m,60)
        case 'timeUnits',[d,h,m,s,unit]:
            return n(a)==(d*24+h if unit=='h' else (d*24+h)*3600+m*60+s if unit=='s' else (d*24+h)*60+m)
        case 'readDial',[faces,correct,'select']:
            return faces['AB'.index(a)]==correct and faces[0]!=faces[1]
        case 'readDial',[h,m,s,kind]:
            return re.findall(r'\d+',a)==[str(h),str(m).zfill(2)]+([str(s).zfill(2)] if s is not None else [])
        case 'elapsed',[start,duration,wait,seconds,'arrival']:
            return clock_value(a,seconds)==start+duration+wait
        case 'elapsed',[first,second,_, 'compare']:
            return a==relation(first,second)
        case 'elapsed',[start,end,_,kind]:
            return n(a)==end-start
        case 'compareAngles',[first,second,step]:
            return a==relation(first,second) and first%step==0 and second%step==0
        case 'angleNames',[labels,'vertex']:
            return a==labels[1]
        case 'angleNames',[labels,'reverse']:
            return a==labels[::-1]
        case 'angleNames',([value,_,'right'] | [value,'opposite']):
            return n(a)==value
        case 'angleNames',[x,y,'supplement']:
            return n(a)+x==180 and n(a)==y
        case 'angleNames',[x,_,'class']:
            classifier={0:'nul',90:'droit',180:'plat',360:'plein'}
            return a==classifier.get(x,'aigu' if x<90 else 'obtus')
        case 'composeAngles',[value,k,kind]:
            return n(a)==(value*k if kind=='multiply' else value+k if kind=='add' else Fraction(value,k))
        case 'protractor',[angle_read]:
            return n(a)==angle_read
        case 'triangleAngles',[value,'total']:
            return n(a)==180 and value==180
        case 'triangleAngles',[x,y,kind]:
            return (x+n(a)*2 if kind=='iso' else x+y+n(a))==180
        case 'polygons',[name,options]:
            return options['ABC'.index(a)]==figure[1]==name
        case 'lines',[x,y]:
            return a==('parallèles' if x==y else 'perpendiculaires' if {x,y}=={0,2} else 'sécantes non perpendiculaires')
        case 'disk',[radius,distance,kind]:
            return a==yes(distance in range(radius+1) if kind=='disque' else distance==radius)
        case 'instruments',[tool,options,task]:
            clues={'cercle':'compas','coin':'équerre','milieu':'règle graduée','reporter':'compas','deux points':'règle non graduée'}
            return options['ABC'.index(a)]==next(v for clue,v in clues.items() if clue in task)==tool
        case 'circleParts',[int(distance),kind]:
            return n(a)==(distance*2 if kind=='diamètre' else Fraction(distance,2))
        case 'circleParts',[segment,kind]:
            return a=={'OA':'rayon','AB':'diamètre','CD':'corde'}[segment]==kind
        case 'bisectors',[_, 'center']:
            return a=='médiatrices'
        case 'bisectors',[x,'midpoint']:
            return n(a)==x
        case 'bisectors',[x,y,'equidistant']:
            return a==yes(x==y)
        case 'axes',[family,_]:
            return n(a)=={'carré':4,'rectangle':2,'triangle isocèle':1,'triangle équilatéral':3,
                          'trapèze rectangle':0,'quadrilatère':0,'losange':2}[family]
        case 'reflect',[axis,x,y]:
            u,v=map(n,a.split(';'))
            if axis==0:
                return (x+u)/2==3 and v==y
            if axis==1:
                return (y+v)/2==3 and u==x
            return x-u==v-y and (x+u)==(y+v)
        case 'solids',[idx,options,'name']:
            names=['cube','pavé droit','boule','cylindre','cône','pyramide','prisme droit']
            return options['ABC'.index(a)]==names[idx]
        case 'solids',[idx,'faces']:
            return n(a)=={0:6,1:6,5:5,6:5}[idx]
        case 'nets',[idx,'cube']:
            return a==yes(idx<2)
        case 'nets',[[x,y,z],name,'box']:
            return a==yes(name=='pavé droit' or x==y==z)
        case 'stacks',[heights,'count']:
            return n(a)==sum(heights)
        case 'stacks',[x,y,'compare']:
            return a==relation(sum(x),sum(y))
        case 'route',[start,dx,dy]:
            y,x=divmod(start-1,4)
            assert 0<=x+dx<4 and 0<=y+dy<4
            return n(a)==(y+dy)*4+x+dx+1
        case _:
            raise ValueError((model,v))


counts=Counter()
drawings=0
for line in sys.stdin:
    item=json.loads(line)
    grade,model=item['grade'],item['model']
    figure=item.get('figure')
    try:
        assert verify(model,item['args'],item['answer'],figure)
        if figure:
            verify_figure(figure,item['image'],item['args'])
            drawings+=1
    except (AssertionError, KeyError, ValueError):
        print({k:v for k,v in item.items() if k!='image'},file=sys.stderr)
        raise
    counts[grade,model]+=1
assert len({grade for grade,_ in counts})==3
assert len({model for _,model in counts})==28
print(sum(counts.values()), 'réponses recalculées et', drawings, 'figures contrôlées sur 28 modèles et 3 classes.')
