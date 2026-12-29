"""Oracles 13D.2. Aucun import des formules ni des figures JavaScript."""
from collections import Counter, deque
from fractions import Fraction
from math import acos, asin, atan, degrees, dist, isclose, isqrt
import json
import sys


def number(value):
    return Fraction(str(value).replace(",", ".").strip())


def neg(v):
    return tuple(-x for x in v)


def cube_net(items):
    # Reconstituer chaque carré depuis les traits exportés, puis plier
    # les voisins par rotations de 90° et compter les normales distinctes.
    starts = {(min(it["x"],it["x2"]), it["y"]) for it in items if "value" not in it and
              it["y"] == it["y2"] and abs(it["x2"]-it["x"]) == 25}
    cells = {(x, y) for x, y in starts if sum(
        1 for it in items if it.get("x") == x and it.get("x2") == x
        and min(it.get("y", 0), it.get("y2", 0)) == y
        and abs(it.get("y", 0)-it.get("y2", 0)) == 25
    ) and (x, y+25) in starts}
    # Une ligne de bord inférieure partagée peut faire croire à un carré
    # seulement s'il y a également ses deux côtés verticaux.
    edges = {(it["x"], min(it["y"],it["y2"])) for it in items
             if "value" not in it and it["x"] == it["x2"] and abs(it["y"]-it["y2"]) == 25}
    cells = {(x,y) for x,y in cells if (x+25,y) in edges}
    assert len(cells) == 6
    origin = min(cells)
    orientations = {origin: ((1,0,0), (0,1,0), (0,0,1))}
    queue = deque([origin])
    consistent=True
    while queue:
        x,y = cell = queue.popleft()
        u,v,n = orientations[cell]
        for neighbour, frame in (
            ((x+25,y),(neg(n),v,u)), ((x-25,y),(n,v,neg(u))),
            ((x,y+25),(u,neg(n),v)), ((x,y-25),(u,n,neg(v))),
        ):
            if neighbour not in cells:
                continue
            if neighbour in orientations:
                consistent &= orientations[neighbour] == frame
            else:
                orientations[neighbour] = frame
                queue.append(neighbour)
    assert len(orientations) == 6
    return consistent and len({frame[2] for frame in orientations.values()}) == 6


def figure_check(q):
    key, *spec=q["figure"]
    lines=q["sketch"]["items"]
    assert q["sketch"]["alt"] and lines
    for part in lines:
        assert all(0 <= part[k] <= 300 for k in ("x", "x2") if k in part)
        assert all(0 <= part[k] <= 134 for k in ("y", "y2") if k in part)
    if key=="m4-grid":
        x,y,*_=spec
        x0,y0=150+14*x,65-14*y
        assert -4 <= x <= 4 and -4 <= y <= 4
        assert any(p.get("x")==x0-4 and p.get("x2")==x0+4 and p["y"]==y0 for p in lines)
        assert any(p.get("x")==x0 and p.get("y")==y0-4 and p.get("y2")==y0+4 for p in lines)
    if key=="m4-right":
        point=lambda it, end: (it["x2"],it["y2"]) if end else (it["x"],it["y"])
        a,b,c=(point(line,False) for line in lines[:3])
        assert a[0]==c[0] and a[1]==b[1] and (abs(c[0]-b[0])+abs(c[1]-b[1]))>0
        assert "sans échelle" in q["sketch"]["alt"]
    if key=="m4-thales":
        bow,cotes,parallel=spec
        assert parallel and cotes and bow==q["input"][-1]
        a=(130,60)
        b,c=((p["x2"],p["y2"]) for p in lines[:2])
        small=lines[3]
        d,e=(small["x"],small["y"]),(small["x2"],small["y2"])
        if bow:
            assert (lines[0]["x"],lines[0]["y"]) == d and (lines[1]["x"],lines[1]["y"]) == e
        else:
            assert all((part["x"],part["y"])==a for part in lines[:2])
        cross=lambda u,v: u[0]*v[1]-u[1]*v[0]
        vector=lambda u,v:(v[0]-u[0],v[1]-u[1])
        assert cross(vector(a,b),vector(a,d))==0
        assert cross(vector(a,c),vector(a,e))==0
        assert cross(vector(b,c),vector(d,e))==0
    if key=="m4-classify":
        name,rotation=spec
        assert rotation in (0,35,115)
        edges=[dist((p["x"],p["y"]),(p["x2"],p["y2"])) for p in lines[:3]]
        if name=="triangle rectangle":
            a,b,c=sorted(edges)
            assert isclose(a*a+b*b,c*c)
        elif name=="triangle équilatéral":
            assert isclose(min(edges),max(edges))
        else:
            assert any(isclose(a,b) for i,a in enumerate(edges) for b in edges[i+1:]) and not isclose(min(edges),max(edges))


def solution(q):
    model,v=q["model"],q["input"]
    match model:
        case "axis":
            start,step,index,read=v
            _,first,last,mark=q["figure"]
            assert number(first)==Fraction(start,10) and number(last)-number(first)==Fraction(4*step,10)
            assert mark == (index if read else None)
            return Fraction(start+step*index,10) if read else "ABCDE"[index]
        case "grid":
            return v
        case "altitude":
            return sum(v)
        case "globe":
            latitude,longitude,ask=v
            assert latitude<=90 and longitude<=180
            return latitude if ask else longitude
        case "axial":
            x,y,axis=v
            return list([(-x,y),(x,-y),(y,x)][axis])
        case "central":
            return [-n for n in v]
        case "translate":
            x,y,p,q=v
            return [x+p,y+q]
        case "turn":
            x,y,clockwise=v
            z=complex(x,y)*(-1j if clockwise else 1j)
            return [int(z.real),int(z.imag)]
        case "dilate":
            x,y,k=v
            assert k != 0
            return [k*x,k*y]
        case "scaleShape":
            before,k,power,reduce=v
            assert before>0 and k>1 and q["unit"]==["cm","cm²","cm³"][power-1]
            return before*Fraction(1,k)**power if reduce else before*k**power
        case "stack":
            heights,top=v
            assert q["figure"]==["stacks",heights]
            return len(heights) if top else len([(i,j) for i,h in enumerate(heights) for j in range(h)])
        case "solid":
            kind,choices=v
            name=["cube","pavé droit","boule","cylindre","cône","pyramide","prisme droit"][kind]
            assert q["figure"]==(["m3-prism"] if kind==6 else ["solid",kind])
            return "AB"[choices.index(name)]
        case "net":
            return "oui" if cube_net(q["sketch"]["items"]) else "non"
        case "volume":
            *dims,kind=v
            assert all(d>0 for d in dims)
            if kind=="prism":
                a,b,h=dims
                return a*b*h
            a,h=dims
            if kind=="pyramide":
                return Fraction(a*h,3)
            if kind=="boule":
                assert q["grade"]=="3e"
                return Fraction(4*a**3,3)
            if kind=="cône":
                assert q["grade"]=="4e"
                return Fraction(a*a*h,3)
            return a*a*h
        case "convert":
            n,unit=v
            assert q["unit"]=={"l":"L","cm3":"cm³","kmh":"km/h","ms":"m/s"}[unit]
            return {"l":n,"cm3":n*1000,"kmh":Fraction(5*n*3600,1000),"ms":Fraction(18*n*1000,3600)}[unit]
        case "opening":
            a,task=v
            if task=="equerre":
                return 180-90-a
            return {0:"nul",90:"droit",180:"plat",360:"plein"}.get(a,"aigu" if a<90 else "obtus")
        case "triangles":
            name,choices=v
            assert q["figure"][1]==name
            return "ABC"[choices.index(name)]
        case "bisector":
            if len(v)==2:
                return Fraction(v[0],2)
            return "oui" if v[0]==v[1] else "non"
        case "median":
            return Fraction(v[0],2)
        case "quadrilateral":
            return ["rectangle","losange","carré"][v[0]]
        case "area":
            a,h,kind=v
            return {"disk":a*a,"triangle":Fraction(a*h,2),"parallelogram":a*h}[kind]
        case "rightTest":
            a,b,c=sorted(v)
            assert c<a+b
            return "oui" if c*c==a*a+b*b else "non"
        case "rightSide":
            a,c=v
            assert 0<a<c
            b=isqrt(c*c-a*a)
            assert a*a+b*b==c*c and q["figure"]==["m4-right",a,None,c]
            return b
        case "intercept":
            u,height,k,bow=v
            assert u>0 and height>0 and k>1 and (not bow or q["grade"]=="3e")
            assert q["figure"][2]==[u*k,u,height*k]
            return Fraction(u*height*k,u*k)
        case "parallelTest":
            ab,ad,ac,ae,bow=v
            assert min(ab,ad,ac,ae)>0 and (bow and q["grade"]=="3e" or ad<ab and ae<ac)
            return "oui" if ad*ac==ae*ab else "non"
        case "ratio" | "trigLength" | "trigAngle":
            if model=="trigLength":
                known,target,fn=v
                assert known>0 and target>0 and (fn=="tangente" or target<known)
                return known*Fraction(target,known)
            a,b,c,fn=v
            assert a*a+b*b==c*c
            fraction={"cosinus":Fraction(a,c),"sinus":Fraction(b,c),"tangente":Fraction(b,a)}[fn]
            if model=="trigAngle":
                angle=degrees({"cosinus":acos,"sinus":asin,"tangente":atan}[fn](float(fraction)))
                return round(angle)
            return fraction
        case "similar":
            a,b,c,d,e,f=v
            assert c<a+b and f<d+e
            return "oui" if Fraction(d,a)==Fraction(e,b)==Fraction(f,c) else "non"
        case "construction":
            a,b,c=sorted(v)
            return "oui" if a+b>c else "non"
        case _:
            raise AssertionError(model)


audited=json.load(sys.stdin)
counts=Counter()
graphs=0
for q in audited["items"]:
    try:
        if "figure" in q:
            figure_check(q)
            graphs+=1
        expected=solution(q)
        text=q["answer"]
        actual=([number(v) for v in text.split(";")] if isinstance(expected,list)
                else text if isinstance(expected,str) else number(text))
        assert actual==expected,(actual,expected)
        if q["grade"]=="4e" and q["model"] in ("ratio","trigLength","trigAngle"):
            assert q["input"][-1]=="cosinus"
    except (AssertionError, ValueError) as error:
        raise AssertionError({k:v for k,v in q.items() if k != "sketch"}) from error
    counts[q["model"]]+=1
print(f"{sum(counts.values())} réponses sur {len(counts)} modèles, {graphs} figures contrôlées.")
print(f"{audited['testedSessions']} simulations de devoir et reprise, {audited['distinct']} signatures distinctes.")
