"""Fetch only inside the trusted workflow; persist an allowlisted aggregate."""
import collections, csv, io, json, os, pathlib, re, sys, urllib.request
ROOT=pathlib.Path(__file__).resolve().parents[1]
SCHEMA=json.loads((ROOT/'scripts/schema.json').read_text())
TARGET=ROOT/'src/data/results.json'
def norm(s):
    return ' '.join((s or '').casefold().strip().split()).rstrip('!?.,')
def parse(raw, previous=None):
    reader=csv.DictReader(io.StringIO(raw.lstrip('\ufeff')))
    headers=reader.fieldnames or []
    if 'Timestamp' not in headers or len(headers)!=len(set(headers)):
        raise ValueError('Invalid response schema')
    if not any(q in headers for q in SCHEMA['awards']):
        raise ValueError('No recognized award columns')
    rows=[]; seen=set()
    for row in reader:
        if None in row: raise ValueError('Malformed CSV row')
        if not (row.get('Timestamp') or '').strip(): continue
        key=tuple(row.get(h) for h in headers)
        if key in seen: continue
        seen.add(key); rows.append(row)
    if not rows: raise ValueError('Empty response sheet')
    if previous and len(rows)<previous.get('responseCount',0) and os.environ.get('ALLOW_RESPONSE_DECREASE')!='1':
        raise ValueError('Response count decreased; retain snapshot pending review')
    roster={norm(p):p for p in SCHEMA['people']}
    def tally(q, aliases, open_text=False):
        result=collections.Counter()
        for row in rows:
            key=norm(row.get(q))
            if not key: continue
            name=aliases.get(key)
            if name is None:
                if open_text: name='Other responses'
                else: continue
            result[name]+=1
        return {'question':q,'votes':[{'name':name,'count':count} for name,count in sorted(result.items(),key=lambda x:(-x[1],x[0]))]}
    def section(questions, open_text=False):
        old={x['question']:x for x in (previous or {}).get('favorites' if open_text else 'awards',[])}
        output=[]
        for q in questions:
            if q not in headers:
                print('Missing approved column:',q)
                if q in old: output.append(old[q])
            else: output.append(tally(q,SCHEMA['favorites'][q] if open_text else roster,open_text))
        return output
    # Publish only the explicitly requested gratitude question verbatim.
    candidates=[h for h in headers if 'grateful' in norm(h) and ('someone' in norm(h) or 'who' in norm(h))]
    if len(candidates)==1:
        gratitude=[row[candidates[0]] for row in rows if (row.get(candidates[0]) or '').strip()]
    else:
        gratitude=(previous or {}).get('gratitude',[])
        print('Gratitude column missing or ambiguous; retaining previous notes')
    return {'schema':1,'responseCount':len(rows),'awards':section(SCHEMA['awards']),'favorites':section(SCHEMA['favorites'],True),'gratitude':gratitude}
def main():
    old=json.loads(TARGET.read_text()) if TARGET.exists() else None
    if len(sys.argv)>1:
        raw=pathlib.Path(sys.argv[1]).read_text(encoding='utf-8-sig')
    else:
        url=os.environ.get('SHEET_CSV_URL')
        if not url: print('SHEET_CSV_URL not set; using seeded snapshot'); return
        try:
            with urllib.request.urlopen(url,timeout=30) as resp:
                data=resp.read(2_000_001)
                if len(data)>2_000_000: raise ValueError('CSV too large')
                raw=data.decode('utf-8-sig')
        except Exception as exc:
            # Do not log the secret URL, even on an HTTP error.
            raise RuntimeError('Sheet retrieval failed: '+type(exc).__name__) from None
    data=parse(raw,old)
    if data==old: print('Snapshot unchanged'); return
    tmp=TARGET.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
    tmp.replace(TARGET)
    print('Validated aggregate:',data['responseCount'],'responses')
if __name__=='__main__': main()
