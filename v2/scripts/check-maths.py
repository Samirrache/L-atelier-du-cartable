"""Recalcul hors ligne des énoncés rendus, sans les données internes de résolution."""
import ast
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
import json
from math import isqrt
import operator
from pathlib import Path
import re
import subprocess

EXPORT = """
import { catalogue } from './src/content/catalogue.js'
import { grades } from './src/domain/family.js'
import { bank } from './src/engine/sheet.js'
for (const t of grades.flatMap(catalogue)) {
  if (t.subject!=='maths' || t.status!=='disponible') continue
  for (const level of [0,1,2]) {
    for (const {prompt,answer} of bank(t,level)) {
      console.log(JSON.stringify([t.grade,level,t.id,prompt,answer]))
    }
  }
}
"""
OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
       ast.Div: operator.truediv, ast.Pow: operator.pow}


def expression(text, x=None):
    """Lire les seuls opérateurs imprimés et calculer en rationnels exacts."""
    text = text.replace("×", "*").replace("−", "-").replace("÷", "/").replace("^", "**")
    text = re.sub(r"(?<=\d)(?=x|\()", "*", text.replace(",", "."))

    def solve(node):
        if isinstance(node, ast.BinOp):
            return OPS[type(node.op)](solve(node.left), solve(node.right))
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
            return -solve(node.operand)
        if isinstance(node, ast.Constant) and type(node.value) in (float, int):
            return Fraction(str(node.value))
        if isinstance(node, ast.Name) and node.id == "x" and x is not None:
            return Fraction(x)
        raise ValueError(text)

    return solve(ast.parse(text.strip(), mode="eval").body)


def verify(key, prompt, answer):
    numbers = list(map(int, re.findall(r"[0-9]+", prompt)))
    first = numbers[0]
    value = answer.replace(",", ".")
    if key in {"addition", "soustraction", "produit", "decimaux", "echelle", "priorites", "relatifs"}:
        return expression(prompt.split(":")[1].rstrip(".")) == Fraction(value)
    if key == "billes":
        return sum(numbers) == int(value)
    if key == "complement":
        return first + int(value) == numbers[1]
    if key == "comparaison":
        return {"<": operator.lt, ">": operator.gt}[answer](*numbers)
    if key == "suite":
        step, a, b, c = numbers
        return b-a == c-b == int(value)-c == step
    if key == "decomposition":
        return expression(answer) == first
    if key == "double":
        return int(value) == (Fraction(first, 2) if "moitié" in prompt else first*2)
    if key == "monnaie":
        count, price, paid = numbers
        return answer == f"{paid-count*price} €"
    if key == "conversion":
        units = {"m": (100, "cm"), "h": (60, "min"), "€": (100, "centimes"),
                 "km": (1000, "m"), "kg": (1000, "g")}
        factor, unit = units[prompt.split()[2]]
        return prompt.endswith("en "+unit+".") and answer == f"{first*factor+sum(numbers[1:])} {unit}"
    if key == "fraction":
        numerator, denominator, quantity = numbers
        return Fraction(numerator, denominator)*quantity == int(value)
    if key == "division":
        quotient, rest = divmod(*numbers)
        return answer == f"Quotient {quotient}, reste {rest}"
    if key == "proportion":
        count, price, target = numbers
        return Fraction(price, count)*target == int(value.removesuffix(" €")) and value.endswith(" €")
    if key == "rectangle":
        a, b = numbers[:2]
        return answer == (f"{a*b} cm²" if "aire" in prompt else f"{2*(a+b)} cm")
    if key == "duree":
        minutes = 60*first + sum(numbers[1:])
        if "décimales" in prompt:
            return value.endswith(" h") and Fraction(value[:-2])*60 == minutes
        return value == f"{minutes} min"
    if key == "somme":
        a, b, c, d, denom = numbers
        return Fraction(a,b)+Fraction(c,d) == Fraction(value) and value.endswith("/"+str(denom))
    if key == "remise":
        return value.endswith(" €") and Fraction(value[:-2]) == first*Fraction(100-numbers[1],100)
    if key == "angle":
        return 0 < sum(numbers) < 180 and value == f"{180-sum(numbers)}°"
    if key == "arrondi":
        precision = "0.01" if "centième" in prompt else "0.1" if "dixième" in prompt else "1"
        return Decimal(prompt.split()[1].replace(",", ".")).quantize(
            Decimal(precision), rounding=ROUND_HALF_UP) == Decimal(value)
    if key == "equation":
        left, right = prompt.split(":")[1].rstrip(".").split("=")
        x = int(answer.removeprefix("x = "))
        return expression(left,x) == expression(right,x) and expression(left,x+1) != expression(right,x+1)
    if key == "developper":
        if "Factorise" in prompt:
            formula = prompt.split(" ",1)[1].split(" par ")[0]
            if not answer.startswith(str(numbers[-1])+"("):
                return False
        else:
            formula = prompt.split(":")[1].rstrip(".")
            if "(" in answer:
                return False
        return all(expression(formula,t) == expression(answer,t) for t in (0,1))
    if key == "pythagore":
        square = sum(n*n for n in numbers)
        root = isqrt(square)
        return root*root == square and answer == f"{root} cm"
    if key == "puissances":
        formula = prompt.split(" ",1)[1].split(" sous ")[0]
        return answer.startswith("10^") and expression(formula) == expression(answer)
    if key == "scientifique":
        n = Fraction(prompt.split()[-1].rstrip(".").replace(",", "."))
        return 1 <= Fraction(value.split()[0]) < 10 and expression(answer) == n
    raise ValueError(key)


if __name__ == "__main__":
    result = subprocess.check_output(["node", "--input-type=module", "-e", EXPORT],
                                     cwd=Path(__file__).resolve().parents[1], text=True)
    counts = Counter()
    for line in result.splitlines():
        grade, level, key, prompt, answer = json.loads(line)
        if not verify(key, prompt, answer):
            raise SystemExit(line)
        counts[key] += 1
    print(dict(sorted(counts.items())))
    print(len(counts), "notions,", sum(counts.values()), "réponses recalculées depuis les énoncés")
