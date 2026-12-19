import json, sys, pandas as pd
from shapely.geometry import shape, Point, mapping
from shapely.strtree import STRtree
src, out = sys.argv[1], sys.argv[2]
b = json.load(open(f'{src}/KH_JAMBI_2024_batas_kabkota.geojson'))
polys = [shape(f['geometry']) for f in b['features']]
names = [f['properties']['NAMA'] for f in b['features']]
tree = STRtree(polys)
df = pd.read_csv(f'{src}/KH_JAMBI_2024_titik.csv', dtype={'JAM_UTC': str})
def find(lon, lat):
    p = Point(lon, lat)
    for i in tree.query(p, predicate='intersects'):
        return names[i]
    # nearest fallback
    return names[int(tree.nearest(p))]
df['KABKOTA'] = [find(x, y) for x, y in zip(df.BUJUR, df.LINTANG)]
df['JAM_UTC'] = df.JAM_UTC.str.zfill(4)
print(df.KABKOTA.value_counts()); print(df.KEYAKINAN.value_counts()); print(df.JENIS_SUMBER.value_counts()); print(df.SATELIT.value_counts())
# compact point data as JSON arrays
sat = {'N':'NOAA-20','S':'S-NPP'}
rows = [[int(r.ID), round(r.LINTANG,5), round(r.BUJUR,5), r.TANGGAL, r.JAM_UTC, r.SATELIT, r.KEYAKINAN, float(r.FRP), int(r.JENIS_SUMBER[0]), r.KABKOTA] for r in df.itertuples()]
json.dump({'cols':['id','lat','lng','tgl','jam','sat','conf','frp','jenis','kab'],'rows':rows}, open(f'{out}/hotspot.json','w'), separators=(',',':'))
# simplified boundaries w/ counts
cnt = df.KABKOTA.value_counts().to_dict()
feats=[]
for f,g in zip(b['features'],polys):
    s = g.simplify(0.0008, preserve_topology=True)
    p = dict(f['properties']); p['HOTSPOT']=int(cnt.get(p['NAMA'],0)); p['KEPADATAN']=round(p['HOTSPOT']/p['LUAS_KM2'],3)
    feats.append({'type':'Feature','properties':p,'geometry':mapping(s)})
json.dump({'type':'FeatureCollection','features':feats}, open(f'{out}/batas_kabkota.geojson','w'), separators=(',',':'))
# CSV with kab/kota for download
df.to_csv(f'{out}/KH_JAMBI_2024_titik_kabkota.csv', index=False)
