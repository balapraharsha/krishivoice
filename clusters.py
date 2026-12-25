"""Candidate neighborhoods for explicit, consented coordinates only."""
from math import radians, sin, cos, asin, sqrt, isfinite

def distance(a,b):
    x,y=map(radians,(a['lat'],b['lat']))
    d=radians(a['lon']-b['lon'])
    h=sin((x-y)/2)**2+cos(x)*cos(y)*sin(d/2)**2
    return 12742000*asin(sqrt(min(1,h)))

def candidates(rows,radius=2000,hours=72,minimum=3,accuracy=100):
    def precise(r):
        return (all(r.get(k) for k in ('farm','crop','symptom','id'))
            and all(type(r.get(k)) in (float,int) and isfinite(r[k]) for k in ('lat','lon','accuracy','observed'))
            and abs(r['lat'])<=90 and abs(r['lon'])<=180 and 0<=r['accuracy']<=accuracy
            and r.get('tier') in ('reported','verified'))
    valid=sorted(filter(precise,rows),key=lambda r:(r['observed'],r['id']))
    groups={}
    for anchor in valid:
        farms={}
        for r in valid:
            if all(r[k]==anchor[k] for k in ('crop','symptom','tier')) and (
                0<=anchor['observed']-r['observed']<=hours*3600 and distance(r,anchor)<=radius):
                farms[r['farm']]=r['id']
        if len(farms)>=minimum:
            ids=tuple(sorted(farms.values()))
            groups[ids]=dict(members=ids,count=len(ids),tier=anchor['tier'],center=anchor['id'],
                reason=f"Same {anchor['crop']} / {anchor['symptom']} within {radius} m and {hours} h of center. Human review required.")
    return list(groups.values())

