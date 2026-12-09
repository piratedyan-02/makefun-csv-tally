import subprocess, random, sys
from collections import Counter

def ref(data: bytes) -> bytes:
    if not data:
        return b""
    lines = data.split(b"\n")
    if data.endswith(b"\n"):
        lines = lines[:-1]
    counts = Counter()
    for line in lines:
        if line.endswith(b"\r"):
            line = line[:-1]
        first = line.split(b",", 1)[0]
        counts[first] += 1
    out = b""
    for k in sorted(counts):
        out += k + b" " + str(counts[k]).encode() + b"\n"
    return out

def run(data: bytes) -> bytes:
    p = subprocess.run(["node", "main.ts"], input=data, capture_output=True)
    assert p.returncode == 0, f"exit {p.returncode}: {p.stderr!r}"
    return p.stdout

cases = [
    b"", b"\n", b"a\n", b"a", b"a,b\n", b"a,b,c\na,d\nb,e\n",
    b",x\n,y\n,z\n", b",\n,\n", b"a\r\nb\r\n", b"a,b\r\nc,d\r\n",
    b"a,b", b"a,b\r\nc", b"\n\n\n", b"a\n\nb\n", b"\n,\n",
    b"b,1\na,2\nb,3\n", b"\xff\xfe,1\n\xff,2\n", b"z,1\nZ,1\n10,1\n2,1\n",
    b"a,,,\n", b",,,", b"a,b\n" * 1000,
    b"key,value\r\nkey,other\r\n", b"no-comma-line\n",
    b"a\r\nb\nc\r\nd", b"\r\n", b"\r", b"a\rb,c\n",
]
random.seed(7)
alphabet = b"ab,\n\r\xff\x00"
for _ in range(300):
    n = random.randint(0, 80)
    cases.append(bytes(random.choice(alphabet) for _ in range(n)))
# many distinct keys, random binary-ish
for _ in range(20):
    rows = []
    for _ in range(500):
        k = bytes(random.choice(b"abcXYZ019,\r") for _ in range(random.randint(0, 8)))
        rows.append(k + b",v")
    cases.append(b"\n".join(rows) + (b"\n" if random.random() < 0.5 else b""))

fails = 0
for idx, c in enumerate(cases):
    got, want = run(c), ref(c)
    if got != want:
        fails += 1
        print(f"FAIL case {idx}: len={len(c)} input={c[:120]!r}\n  got={got[:200]!r}\n want={want[:200]!r}")
print(f"{len(cases)} cases, {fails} failures")
sys.exit(1 if fails else 0)
