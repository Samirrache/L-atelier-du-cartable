"""Oracle indépendant des exercices et du dessin de 13D.3. Lit le JSON sur stdin."""
from collections import Counter
from fractions import Fraction
from itertools import product
from math import atan2, isclose, pi
from statistics import median, mean
import json
import sys


def number(text):
    return Fraction(text.rstrip("%").replace(",", ".")) / (100 if text.endswith("%") else 1)


def position(start, instructions, blocked=()):
    row, col = divmod(start - 1, 4)
    for letter in instructions:
        row += (letter == "S") - (letter == "N")
        col += (letter == "E") - (letter == "O")
        assert 0 <= row < 4 and 0 <= col < 4
        assert row * 4 + col + 1 not in blocked
    return row * 4 + col + 1


def solution(item):
    values = item["input"]
    match item["model"]:
        case "tally":
            sequence, category = values
            return Counter(sequence)[category]
        case "frequency":
            counts, index = values
            return Fraction(counts[index], sum(counts))
        case "mean":
            return mean(values[0])
        case "readChart":
            counts, _, index, right = values
            return counts[index] if right is None else abs(counts[index] - counts[right])
        case "pie":
            counts, index, other, total = values
            selected = counts[index] + (counts[other] if other is not None else 0)
            return Fraction(total * selected, sum(counts))
        case "median":
            return median(values[0])
        case "range":
            ordered = sorted(values[0])
            return ordered[-1] - ordered[0]
        case "histogram":
            bounds, counts, _, left, right = values
            assert len(set(b-a for a,b in zip(bounds,bounds[1:]))) == 1
            return sum(n for x,n in zip(bounds,counts) if bounds[left] <= x < bounds[right])
        case "chance":
            size, limit = values
            assert size > 0
            return Fraction(len([x for x in range(1, size+1) if x <= limit]), size)
        case "wordChance":
            assert values[0] > 0
            return Fraction(1, values[0])
        case "event":
            semantic, shift = values
            options = [0, 1, 2]
            options = options[shift:] + options[:shift]
            return "ABC"[options.index(semantic)]
        case "scale":
            size, low, high, shift = values
            assert 0 < low < high < size
            counts = [0,low,high,size]
            paired = list(zip(counts[shift:]+counts[:shift], "ABCD"))
            return " ; ".join(letter for _,letter in sorted(paired))
        case "opposite":
            size, wins = values
            return Fraction(len(range(wins, size)), size)
        case "doubleDraw":
            blue, yellow, replacement, goal = values
            colors = ["B"]*blue + ["J"]*yellow
            pairs = [(colors[a], colors[b]) for a,b in product(range(len(colors)), repeat=2)
                     if replacement or a != b]
            match goal:
                case 0:
                    favorable = pairs.count(("B","B"))
                case 1:
                    favorable = sum(a != b for a,b in pairs)
                case 2:
                    favorable = pairs.count(("J","J"))
            return Fraction(favorable, len(pairs))
        case "observed":
            size, trials, result = values
            assert 0 <= result <= trials and size > 0
            gap = Fraction(result, trials) - Fraction(1, size)
            return ">" if gap > 0 else "<" if gap < 0 else "="
        case "fourth":
            before, initial, after = values
            return Fraction(initial, before) * after
        case "classify":
            points = values[0]
            assert points[0][0] == 0
            ratios = {Fraction(y,x) for x,y in points if x}
            return "oui" if points[0][1] == 0 and len(ratios) == 1 else "non"
        case "table" | "graph":
            points, index, reverse = values
            x, y = points[index]
            assert len({a for a,_ in points}) == len(points)
            if reverse:
                assert sum(b == y for _,b in points) == 1
            return x if reverse else y
        case "formula":
            slope, offset, _ = values
            parts = item["prompt"].split("lettre. ")[1].rstrip(".").split(" ; ")
            models = [part[3:].replace("×", "*") for part in parts]
            def coefficients(expression):
                terms = [term.strip().split(" * ") for term in expression.split(" + ")]
                return tuple(sum(value if term == ["x"] else
                    int(term[0]) if len(term) == 1 else
                    (value if term[0] == "x" else int(term[0])) *
                    (value if term[1] == "x" else int(term[1]))
                    for term in terms) for value in (0,1))
            candidates = [i for i,expr in enumerate(models) if coefficients(expr) == (offset,slope+offset)]
            assert len(candidates)==1
            return "ABC"[candidates[0]]
        case "affine":
            a, b, x, y, kind = values
            assert a and y == a*x+b
            return {"image":a*x+b,"antecedent":Fraction(y-b,a),"coefficient":b}[kind]
        case "change":
            percent, increase, reverse = values
            assert 0 < percent < 100
            previous = 100
            updated = previous + (percent if increase else -percent)
            return abs(Fraction(updated-previous,previous)) if reverse else Fraction(updated,previous)
        case "program":
            start, add, factor, grouped, input_only = values
            return start if input_only else sum([start+add]*factor) if grouped else sum([start]*factor)+add
        case "blocks":
            a, b, shift = values
            # Les trois expressions se distinguent par (valeur en 0, valeur en 1).
            assert len({(a*b,(1+a)*b),(a,b+a),(a*b,1+a*b)}) == 3
            return "ABC"[([0,1,2][shift:]+[0,1,2][:shift]).index(0)]
        case "route":
            if item["format"] == "path":
                start, end, size, blocked = values
                commands = item["answer"].split(" ; ")
                assert len(commands) == size and position(start,commands,blocked) == end
                return item["answer"]
            start, direction, steps, vertical, times = values
            return position(start, [direction]*steps + [vertical]*times)
        case "branch":
            limit, x, add, remove, include = values
            delta = add if x > limit or x == limit and include else -remove
            return x+delta
        case "stop":
            x, threshold, step, count = values
            assert step > 0
            iterations = 0
            while x < threshold:
                x += step
                iterations += 1
                assert iterations < 100
            return iterations if count else x
        case _:
            raise AssertionError(item["model"])


def shape(item):
    kind, *spec = item["figure"]
    lines = [obj for obj in item["sketch"]["items"] if "x2" in obj]
    labels = [obj for obj in item["sketch"]["items"] if "value" in obj]
    alt = item["sketch"]["alt"]
    assert alt and lines and labels
    assert all(0 <= obj.get("x2",obj["x"]) <= 300 and 0 <= obj.get("y2",obj["y"]) <= 140
               and 0 <= obj["x"] <= 300 and 0 <= obj["y"] <= 140 for obj in lines+labels)
    match kind:
        case "c4data-graph":
            points, joined, x_name, y_name, x_step, y_step = spec
            assert x_step > 0 and y_step > 0 and x_name in alt and y_name in alt
            assert item["grade"] != "5e" or not joined
            markers = [line for line in lines if line["weight"] == 3.7]
            assert len(markers) == len(points)
            point_for = lambda x,y: (51+36*x/x_step, 106-14*y/y_step)
            for (x,y), mark in zip(points,markers):
                assert x % x_step == 0 and y % y_step == 0, "Lecture exacte sur des graduations"
                assert f"({x} ; {y})" in alt
                assert all(isclose(a,b,abs_tol=1e-8) for a,b in zip(point_for(x,y),((mark["x"]+mark["x2"])/2, mark["y"])))
            for index in range(7):
                x,y = point_for(index*x_step,index*y_step)
                assert any(obj["x"]==x-4 and obj["y"]==120 and obj["value"]==str(index*x_step) for obj in labels)
                if index:
                    assert any(obj["y"]==y+3 and obj["value"]==str(index*y_step) for obj in labels)
            joins = [line for line in lines if line["weight"] == 1.6]
            assert len(joins) == (len(points)-1 if joined else 0)
            for index, edge in enumerate(joins):
                assert all(isclose(a,b,abs_tol=1e-8) for a,b in zip((edge["x"],edge["y"]),point_for(*points[index])))
                assert all(isclose(a,b,abs_tol=1e-8) for a,b in zip((edge["x2"],edge["y2"]),point_for(*points[index+1])))
        case "c4data-histogram":
            bounds, counts, step = spec
            assert item["grade"] == "3e" and step > 0 and min(counts) >= 0
            tops = [line for line in lines if line["weight"] == 1.4 and line["y"] == line["y2"]]
            assert len(tops) == len(counts)
            for i,(top,count) in enumerate(zip(tops,counts)):
                assert (top["x"],top["x2"],top["y"]) == (47+i*57,47+(i+1)*57,107-15*count/step)
                assert f"[{bounds[i]} ; {bounds[i+1]}[ : {count}" in alt
            for index,bound in enumerate(bounds):
                assert any(obj["x"]==42+index*57 and obj["value"]==str(bound) for obj in labels)
            assert all(any(obj["y"]==110-15*i and obj["value"]==str(i*step) for obj in labels) for i in range(6))
        case "c3data-chart":
            form, categories, counts, step, unit = spec
            assert step>0 and form=="barres" and unit in alt
            for index,count in enumerate(counts):
                assert categories[index]+f" : {count}" in alt
                assert any(line["x"]==65+61*index and line["x2"]==87+61*index and line["y"]==line["y2"]==108-15*count/step
                           for line in lines)
        case "c3data-pie":
            counts, categories = spec
            sectors = [line for line in lines if line["x"]==150 and line["y"]==66]
            assert len(sectors)==len(counts)
            for i,edge in enumerate(sectors):
                angle=atan2(edge["x2"]-150,66-edge["y2"]) % (2*pi)
                assert isclose(angle/(2*pi), sum(counts[:i])/sum(counts),abs_tol=1e-8)
                assert categories[i]+f" occupe {counts[i]}" in alt
        case "c3data-table":
            headers, rows = spec
            assert all(len(row)==len(headers) for row in rows)
            expected=[str(v) if v is not None else "?" for row in [headers,*rows] for v in row]
            assert [obj["value"] for obj in labels]==expected
            for row in rows:
                assert all(header+" : "+("à compléter" if value is None else str(value)) in alt
                           for header,value in zip(headers,row))
        case "c3data-grid":
            start, end, blocked = spec
            annotations={start:"D", **({end:"A"} if end is not None else {})}
            annotations.update({n:"X" for n in blocked})
            for value in range(1,17):
                row,col=divmod(value-1,4)
                assert any(obj["x"]==87+32*col and obj["y"]==16+32*row and obj["value"]==str(value) for obj in labels)
                if value in annotations:
                    assert any(101+32*col<=obj["x"]<=102+32*col and obj["y"]==28+32*row and
                               obj["value"]==annotations[value] for obj in labels)
        case _:
            raise AssertionError(kind)


audit=json.load(sys.stdin)
models=Counter()
boundaries=Counter()
figures=0
for item in audit["items"]:
    try:
        if "figure" in item:
            shape(item)
            figures+=1
        grade, model = item["grade"], item["model"]
        assert grade=="3e" or model not in {"range","histogram","doubleDraw","observed","affine","change","stop"}
        assert grade!="5e" or model not in {"median","opposite","branch"}
        predicted=solution(item)
        assert predicted==(item["answer"] if isinstance(predicted,str) else number(item["answer"])), predicted
        if model in {"chance","opposite","doubleDraw","frequency","wordChance"}:
            assert 0 <= predicted <= 1
            if predicted in (0,1):
                boundaries[predicted]+=1
        if model=="stop" and item["input"][0] >= item["input"][1]:
            boundaries["zéro répétition"]+=1
    except (AssertionError, ValueError) as error:
        raise AssertionError({k:v for k,v in item.items() if k != "sketch"}) from error
    models[model]+=1
assert all(boundaries[x] > 0 for x in (0,1,"zéro répétition"))
print(f"{sum(models.values())} réponses sur {len(models)} modèles. {figures} figures et alternatives textuelles contrôlées.")
print(f"{audit['testedSessions']} simulations de devoir et reprise. {audit['distinct']} signatures distinctes. Cas limites : {dict(boundaries)}.")
