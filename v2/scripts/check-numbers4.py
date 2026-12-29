"""Recalcule les exercices 13D.1 par arithmétique exacte, sans importer leur générateur."""
from collections import Counter
from fractions import Fraction
from math import gcd, isqrt
import json
import re
import sys


def number(text):
    return Fraction(text.strip().replace(",", "."))


def check(case):
    model, v = case["model"], case["input"]
    answer, prompt = case["answer"], case["prompt"]
    match model:
        case "decimal":
            match v:
                case [n, d, "div"]:
                    assert d != 0 and number(answer) == Fraction(n, 10 * d)
                case [a, b, "mul"]:
                    assert case["grade"] != "5e" and number(answer) == Fraction(a, 10) * Fraction(b, 10)
                case [a, b, c, op]:
                    right = Fraction(b, 10)
                    assert number(answer) == Fraction(a + c, 10) + (-right if op == "−" else right)
        case "fractionOps":
            a, b, c, d, op = v
            left, right = Fraction(a, b), Fraction(c, d)
            assert all(x > 0 for x in (b, d))
            operations = {
                "add": lambda: left + right, "sub": lambda: left - right,
                "mul": lambda: left * right, "div": lambda: left / right,
            }
            if case["grade"] == "5e":
                assert op in ("add", "sub")
            assert number(answer) == operations[op]()
        case "axis":
            start, end, position, d = v
            kind, first, last, mark = case["figure"]
            assert kind == "graduations" and mark == position and position in range(1, 4)
            assert case["alt"].endswith(f"A vaut {first} et E vaut {last}.")
            assert (number(first), number(last)) == (Fraction(start, d), Fraction(end, d))
            step = (number(last) - number(first)) / 4
            assert step > 0 and number(answer) == number(first) + step * position
        case "opposite":
            n, absolute = v
            assert number(answer) == Fraction(abs(n) if absolute else -n, 10)
        case "equivalence":
            a, b, c, d, task = v
            if task == "quotient":
                assert number(answer)*b == a
            else:
                assert (answer=="oui") == (Fraction(a,b)==Fraction(c,d))
        case "decimalBasics":
            a,b,operation = v
            if operation=="quotient":
                assert number(answer)*Fraction(b,10)==Fraction(a,10) and b!=0
            elif operation=="centième divisé":
                assert number(answer)==Fraction(a,100*b)
            elif operation=="centième multiplié":
                assert number(answer)==Fraction(a*b,100)
            elif operation=="somme":
                assert number(answer)==Fraction(a+b,10)
            else:
                assert number(answer)==Fraction(a*b,10)
        case "compare":
            fractions = re.findall(r"-?\d+/\d+", prompt)
            left, right = map(number, fractions)
            assert answer == ("<" if left < right else ">" if left > right else "=")
        case "powers":
            if case["grade"] == "5e":
                base, exponent, add = v
                assert exponent in (2, 3) and int(answer) == base**exponent + add
            else:
                base, exponent, inverse = v
                if case["grade"] == "4e" and inverse:
                    assert base == 10
                assert base > 0 and exponent >= 0
                assert int(answer) == (-exponent if inverse else base**exponent)
        case "roots":
            n, interval = v
            q = isqrt(n)
            if interval:
                assert q*q < n < (q+1)**2 and answer == f"{q} ; {q+1}"
            else:
                assert q*q == n and int(answer) == q
        case "scientific":
            value = number(re.search(r"scientifique de (\d+(?:,\d+)?)", prompt)[1])
            e = int(answer)
            assert 1 <= value / (Fraction(10)**e) < 10
        case "divisibles":
            n, d = map(int, re.findall(r"\d+", prompt))
            assert d in (2, 3, 5, 9, 10) and (answer == "oui") == (n%d == 0)
        case "euclid":
            n, d = map(int, re.findall(r"\d+", prompt))
            assert tuple(map(int, answer.split(";"))) == divmod(n, d)
        case "prime":
            n, = v
            assert (answer=="oui") == (sum(n%d==0 for d in range(1,n+1))==2)
        case "factors":
            n, = v
            prime_factors = []
            for p in range(2, n+1):
                while n % p == 0:
                    prime_factors.append(p)
                    n //= p
                if n == 1:
                    break
            assert list(map(int, answer.split(";"))) == prime_factors
        case "irreducible":
            n, d = v
            a, b = map(int, answer.split("/"))
            assert gcd(a, b) == 1 and Fraction(n, d) == Fraction(a, b)
        case "substitute":
            x, a, c = map(int, re.findall(r"-?\d+", prompt))
            assert int(answer) == a*x*x-c
        case "equation":
            a, b, c, d = v
            x = number(answer)
            assert a != c and a*x+b == c*x+d
            if case["grade"] == "5e":
                assert c == 0 and (a == 1 or b == 0)
        case "equality":
            a,b,x,expected = v
            assert (answer=="oui") == (a*(x+b)==expected)
        case "expand":
            coefficients = list(map(int, answer.split(";")))
            for x in (-7, 0, 4):
                if len(v) == 4:
                    a, b, c, d = v
                    u, w, z = coefficients
                    assert (a*x+b)*(c*x+d) == u*x*x+w*x+z
                    assert case["grade"] == "3e"
                else:
                    a, b, c = v
                    u, w = coefficients
                    assert a*(b*x+c) == u*x+w
        case "product":
            a, b = v
            actual = list(map(int, answer.split(";")))
            assert case["grade"] == "3e" and sorted(actual) == sorted({a, b})
            assert all((x-a)*(x-b) == 0 for x in actual)
        case "squares":
            n, = v
            assert case["grade"] == "3e"
            if n < 0:
                assert answer == "aucune"
            elif n == 0:
                assert answer == "0"
            else:
                roots = list(map(int, answer.split(";")))
                assert len(set(roots)) == 2 and all(x*x == n for x in roots)
        case "estimate":
            amount, count = v
            assert amount%10 != 5 and int(answer) == 10*((amount+5)//10)*count
        case "story":
            if v[-1] == "livre":
                a, b, c, d, _ = v
                assert 0 < number(answer) == 1-Fraction(a, b)-Fraction(c, d) < 1
            else:
                start, gain, _ = v
                assert number(answer) == Fraction(start, 10)+Fraction(gain, 10)
        case "pattern":
            first,step,rank = v
            values=[first]
            for _ in range(rank-1):
                values.append(values[-1]+step)
            assert int(answer)==values[-1]
        case "model":
            a, x, b = v
            coeff, fee, total = map(int, answer.split(";"))
            assert coeff == a and fee == b and x*coeff+fee == total
            assert case["grade"] != "5e" or fee == 0
        case _:
            raise AssertionError(model)


result = json.load(sys.stdin)
counts = Counter()
for q in result["items"]:
    try:
        check(q)
    except AssertionError as error:
        raise AssertionError(q) from error
    counts[q["model"]] += 1
print(f"{sum(counts.values())} réponses sur {len(counts)} modèles, {counts['axis']} figures de droite graduée.")
print(f"{result['testedSessions']} simulations de devoir et reprise, {result['distinct']} signatures distinctes.")
