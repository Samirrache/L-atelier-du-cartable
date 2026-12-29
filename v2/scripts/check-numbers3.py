"""Oracle indépendant. Depuis v2 : node scripts/numbers3.mjs --oracle | python3 scripts/check-numbers3.py."""
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
import json
from math import ceil, gcd, lcm
import re
import sys

WORDS = dict(zip(
    "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize".split(),
    range(17),
))
WORDS.update(vingt=20, trente=30, quarante=40, cinquante=50, soixante=60)


def cardinal(text):
    tokens = [t.rstrip('s') if t in ('cents', 'vingts', 'millions') else t
              for t in re.split(r"[ -]+", text) if t != 'et']
    for label, scale in [('million', 10**6), ('mille', 1000), ('cent', 100)]:
        if label in tokens:
            index = tokens.index(label)
            head = cardinal(' '.join(tokens[:index])) if index else 1
            return head * scale + (cardinal(' '.join(tokens[index+1:])) if tokens[index+1:] else 0)
    if tokens[:2] == ['quatre', 'vingt']:
        return 80 + sum(WORDS[t] for t in tokens[2:])
    return sum(WORDS[t] for t in tokens)


def number(text):
    return Fraction(''.join(text.split()).replace(',', '.'))


def terms(text, separator=';'):
    return [sum(number(term) for term in entry.split('+')) for entry in text.split(separator)]


def verify(model, values, answer, prompt, figure):
    relation = lambda a, b: '<' if a < b else '=' if a == b else '>'
    yn = lambda boolean: 'oui' if boolean else 'non'
    match model, values:
        case 'ranks', [n, base, kind]:
            return number(answer) == (int(str(n)[-len(str(base))]),
                                      int(str(n)[-len(str(base))])*base, n//base)[kind]
        case 'words', [n, read]:
            spelled = re.search(r'« (.*?) »', prompt)[1] if read else answer
            return cardinal(spelled) == n and (not read or number(answer) == n)
        case 'packs', [p, base, u, incomplete]:
            return number(answer) == (u if incomplete else p*base+u)
        case 'compareWhole', [n, step, 'bounds']:
            a, b = terms(answer)
            return a < n < b and b-a == step and a % step == b % step == 0
        case 'compareWhole', [a, b, strict]:
            return (a-1 < number(answer) < a+1 and number(answer).denominator == 1
                    if strict else answer == relation(a, b))
        case 'orderWhole', [n, down]:
            return terms(answer) == sorted([n, n+11, n+110], reverse=down)
        case ('lineWhole' | 'lineFraction' | 'decimalLine'), [a, step, pos, read, scale, kind]:
            assert figure[0] == 'graduations'
            lower, upper = map(number, figure[1:3])
            value = lower + (upper-lower)*Fraction(pos,4)
            assert value == Fraction(a+pos*step, scale) and upper-lower == Fraction(4*step,scale)
            return number(answer) == value if read else answer == 'ABCDE'[pos]
        case 'multiples', [n, divisor]:
            return answer == yn(not n % divisor)
        case 'divisorList', [a, b, kind]:
            if kind == 'multiple':
                return number(answer) == lcm(a,b)
            divisors = [d for d in range(1, a+1) if gcd(a,d) == d and (b == 0 or gcd(b,d) == d)]
            return number(answer) == divisors[1] if kind == 'smallest' else terms(answer) == divisors
        case 'share', [n, d, gap]:
            return number(answer) == (d-n if gap else Fraction(n,d)) and (gap or figure == ['numberstrip',n,d])
        case 'mixed', [n, d, kind]:
            if kind == 2:
                a,b = terms(answer)
                return a < Fraction(n,d) < b and b-a == 1 and a.denominator == b.denominator == 1
            return terms(answer) == [Fraction(n,d)]
        case 'compareFraction', [a, d, 'list']:
            return terms(answer) == sorted([Fraction(a,d),Fraction(a+1,d),Fraction('2.5')])
        case 'compareFraction', [a, d, b, e]:
            return answer == relation(Fraction(a,d),Fraction(b,e))
        case 'quotientFraction', [a, b, kind]:
            q = Fraction(a,b)
            if kind == 'quotient':
                return number(answer)*b == a
            denominator = q.denominator
            while denominator % 2 == 0:
                denominator //= 2
            while denominator % 5 == 0:
                denominator //= 5
            return answer == ('entier' if q.denominator == 1 else 'décimal non entier' if denominator == 1 else 'non décimal')
        case 'fractionSum', [a,d,b,e,minus]:
            return number(answer) == Fraction(a,d) + (-1 if minus else 1)*Fraction(b,e)
        case 'fractionOf', [a,d,total]:
            return number(answer) == Fraction(total*a,d)
        case 'fractionProduct', [n,a,d]:
            return number(answer) == n*Fraction(a,d)
        case 'decimalSwitch', ([a,b,_, 'usual'] | [a,b,_]):
            return number(answer) == Fraction(a,b)
        case 'decimalRanks', [n,power,kind] if kind != 0:
            assert kind in (1,2)
            return terms(answer) == [Fraction(n,power)]
        case 'decimalRanks', [n,places,0]:
            return number(answer) == n*10 and places in (1,2,3)
        case 'decimalRanks', [n,power,3,rank]:
            return number(answer) == int(str(n).zfill(len(str(power)))[-len(str(power))+rank])
        case 'decimalCompare', [n, _, other, _, 0]:
            return answer == relation(n, other)
        case 'decimalCompare', [n,scale,bounds,_,1]:
            return terms(answer) == [bounds,bounds+1] and bounds<Fraction(n,scale)<bounds+1
        case 'decimalCompare', [n,scale,0,_,2]:
            return number(answer) == Fraction(n,scale)
        case 'decimalCompare', [n,scale,down,_,3]:
            return terms(answer) == sorted([Fraction(v,scale) for v in (n,n+3,n+11)],reverse=down)
        case 'rounding', [n,d,p,'nondecimal']:
            actual = Decimal(n)/Decimal(d)
            return Decimal(answer.replace(',','.')) == actual.quantize(Decimal(10)**-p, rounding=ROUND_HALF_UP)
        case 'rounding', [n,power,p,kind]:
            actual = Decimal(n).scaleb(-power)
            return number(answer) == (int(actual) if kind == 'int' else Fraction(actual.quantize(Decimal(10)**-p, rounding=ROUND_HALF_UP)))
        case 'facts', [a,b,kind]:
            return number(answer) == [a+b,a*b,b,a][kind]
        case 'compensation', [a,b,p,plus]:
            return number(answer) == Fraction(a+(b if plus else -b),10**p)
        case 'mentalProducts', [a,b,divide,'ratio']:
            return number(answer) == (Fraction(a,b) if divide else a*b)
        case 'mentalProducts', [a,b,kind]:
            result = {'product':a*b, 'divide':Fraction(a,b), 'add-tenths':Fraction(a+b,10),
                      'half-tenths':Fraction(a,b*10), 'times-tenths':Fraction(a*b,10)}
            return number(answer) == result[kind]
        case 'powerTen', [n,p,shift,divide]:
            return number(answer) == Fraction(n,10**p) * (Fraction(1,10**shift) if divide else 10**shift)
        case 'estimate', [a,b,unit,plus]:
            rounded = lambda n: int((Decimal(n)/unit).quantize(Decimal(1),rounding=ROUND_HALF_UP))*unit
            return number(answer) == rounded(a)+(rounded(b) if plus else -rounded(b))
        case 'parentheses', [a,b,c,kind]:
            return number(answer) == (a+b)*(c+(kind=='two'))
        case 'decimalAdd', [a,b,p,plus]:
            return number(answer) == Fraction(a+(b if plus else -b),10**p)
        case 'writtenProduct', [a,b,p,q]:
            return number(answer) == Fraction(a,10**p)*Fraction(b,10**q)
        case 'writtenDivision', [n,d,p,kind]:
            return terms(answer) == list(divmod(n,d)) if kind == 'euclid' else number(answer) == Fraction(n,d*10**p)
        case 'additiveStory', [a,b,kind]:
            return number(answer) == (a-b if kind == 'gap' else a+b)
        case 'additiveStory', [a,b,c,d,'steps']:
            return number(answer) == a+b-c+d
        case 'groupsStory', [a,b,kind]:
            if kind == 'lots':
                return terms(answer) == list(divmod(a,b))
            return number(answer) == {'decimal-product':Fraction(a*b,100),
                                      'decimal-quotient':Fraction(a,10*b),
                                      'equal-groups':a*b,'comparison':a*b}[kind]
        case 'groupsStory', [a,b,c,'mixed']:
            return number(answer) == (a-1)*b+c
        case 'enumerate', [a,b]:
            return number(answer) == len({(colour, form) for colour in range(a) for form in range(b)})
        case 'optimize', [n,a,'crate']:
            return number(answer) == ceil(Fraction(n,a))
        case 'optimize', [n,a,_, 'price']:
            return number(answer) == min(ceil(Fraction(n,a))*(a-1),ceil(Fraction(n,a+1))*a)
        case 'fractionStory', [a,b,d]:
            return number(answer) == 1-Fraction(a,d)-Fraction(b,d)
        case 'unknown', [x,a,'symbol']:
            return number(answer)*a == x*a
        case 'unknown', [x,b,'gap']:
            return number(answer)+b == x+b
        case 'unknown', [total,b,a,'bar']:
            return number(answer)*a+b == total
        case 'program', [a,b,c,d]:
            return number(answer)+d == (a+b)*c
        case 'sequence', [a,b,'constant']:
            return number(answer) == a+3*b
        case 'sequence', [a,b,step,'stage']:
            return number(answer) == a+sum(b for _ in range(1,step))
        case 'sequence', [a,b,_, 'arms']:
            return number(answer) == a*b
        case 'recognizeRatio', ['price']:
            return answer == 'oui'
        case 'recognizeRatio', [a,b,shift]:
            return answer == yn(Fraction(a*b,a)==Fraction(2*a*b+shift,2*a))
        case 'scaleLots', [a,b,k,kind]:
            totals = {'add':Fraction(b,a)*(a+k), 'unit':b*k,
                      'reduce':Fraction(b*k,a*k)*a, 'multiply':Fraction(b,a)*(a*k)}
            return number(answer) == totals[kind]
        case 'ratioTable', [a,p,b]:
            assert figure == ['priceTable',a,a*p,b]
            return number(answer)/b == Fraction(figure[2],figure[1])
        case 'mapScale', [scale,cm,reverse]:
            real = Fraction(scale*cm,100)
            return number(answer)*scale/100 == real if reverse else number(answer) == real
        case 'percent', [rate,q,kind]:
            return (answer == f'{rate}/100' if kind==0 else number(answer)==(rate if kind==1 else Fraction(q*rate,100)))
        case _:
            raise ValueError((model,values))


counts = Counter()
for line in sys.stdin:
    item = json.loads(line)
    grade, model = item['grade'], item['model']
    assert verify(model,item['input'],item['answer'],item['prompt'],item.get('figure')),item
    counts[grade,model] += 1
assert len({model for _, model in counts}) == 43
assert len({grade for grade, _ in counts}) == 3
print(sum(counts.values()), 'réponses recalculées par un oracle indépendant sur',
      len({model for _, model in counts}), 'modèles et 3 classes.')
