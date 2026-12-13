"""산책 지도 실물 데이터 받기: Overture Maps(공개 데이터, AWS S3)에서 장소 둘레의 건물 · 길 · 물 · 땅 · 공원을 받아
.cache/overture/<장소>.json 에 OSM(Overpass) 모양 요소 목록으로 쓴다 → scripts/osm-build.mjs 가 그림 좌표로 바꿈.

Overture 데이터는 OpenStreetMap 등에서 옴(ODbL · CDLA). 화면에 '© OpenStreetMap contributors, Overture Maps' 표시.
카카오 지도 · 로드뷰 데이터는 약관상 저장 · 2차 제작이 안 되어 쓰지 않는다.
쓰는 법: pip install pyarrow shapely  →  python3 scripts/overture_fetch.py [장소 id ...]
파일 목록 · 행 묶음 범위는 .cache/overture/index-<release>.json 에 남겨 다음엔 바로 받는다.
"""
import json, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import pyarrow.parquet as pq
from shapely import box as sbox, wkb

BASE = "https://overturemaps-us-west-2.s3.amazonaws.com"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CACHE = os.path.join(ROOT, ".cache", "overture")
TYPES = os.environ.get("TYPES", "buildings/building,transportation/segment,base/water,base/land,base/land_use,base/infrastructure").split(",")
# 영도 2D 랜드마크 지도(scripts/yeongdo-2d.mjs): 남포 · 중앙역 · 영도대교 · 부산대교 · 모모스 · 홈플러스까지 넓게(가운데 · 반폭 m)
EXTRA = [{"id": "yeongdo2d", "lat": 35.0970, "lng": 129.0405, "hx": 1050, "hy": 1100}]


def places():
    src = open(os.path.join(ROOT, "scripts", "osm-places.mjs"), encoding="utf-8").read()
    out = []
    for m in re.finditer(r'id: "(\w+)", lat: ([\d.]+), lng: ([\d.]+), hx: (\d+), hy: (\d+)', src):
        pid, lat, lng, hx, hy = m.group(1), float(m.group(2)), float(m.group(3)), int(m.group(4)), int(m.group(5))
        import math
        kx = 111320 * math.cos(math.radians(lat))
        out.append({"id": pid, "s": lat - hy / 110540, "n": lat + hy / 110540, "w": lng - hx / kx, "e": lng + hx / kx})
    import math
    for e in EXTRA:
        kx = 111320 * math.cos(math.radians(e["lat"]))
        out.append({"id": e["id"], "s": e["lat"] - e["hy"] / 110540, "n": e["lat"] + e["hy"] / 110540, "w": e["lng"] - e["hx"] / kx, "e": e["lng"] + e["hx"] / kx})
    return out


def get(url, rng=None):
    req = urllib.request.Request(url, headers={"Range": f"bytes={rng[0]}-{rng[1]}"} if rng else {})
    for i in range(4):
        try:
            return urllib.request.urlopen(req, timeout=120).read()
        except Exception:
            if i == 3:
                raise


class Remote:
    """HTTP 범위 요청으로 읽는 파일(필요한 조각만 내려받음)"""

    def __init__(self, url, size):
        self.url, self.size, self.pos = url, size, 0

    def seek(self, off, whence=0):
        self.pos = off if whence == 0 else self.pos + off if whence == 1 else self.size + off
        return self.pos

    def tell(self):
        return self.pos

    def read(self, n=-1):
        if n < 0:
            n = self.size - self.pos
        if n == 0:
            return b""
        b = get(self.url, (self.pos, min(self.size, self.pos + n) - 1))
        self.pos += len(b)
        return b

    def readable(self):
        return True

    def seekable(self):
        return True

    closed = False

    def close(self):
        pass


def listing(release, t):
    theme, typ = t.split("/")
    prefix = f"release/{release}/theme={theme}/type={typ}/"
    out, tok = [], None
    while True:
        u = f"{BASE}/?list-type=2&prefix={prefix}" + (f"&continuation-token={urllib.parse.quote(tok)}" if tok else "")
        x = get(u).decode()
        out += [(k, int(s)) for k, s in re.findall(r"<Key>([^<]*)</Key>.*?<Size>(\d+)</Size>", x)]
        m = re.search(r"<NextContinuationToken>([^<]*)</NextContinuationToken>", x)
        if not m:
            return out
        tok = m.group(1)


def groups(key, size):
    """파일의 행 묶음마다 [xmin, ymin, xmax, ymax]"""
    meta = pq.ParquetFile(Remote(f"{BASE}/{key}", size)).metadata
    names = [meta.schema.column(i).path for i in range(meta.num_columns)]
    idx = {k: names.index(f"bbox.{k}") for k in ("xmin", "ymin", "xmax", "ymax")}
    out = []
    for g in range(meta.num_row_groups):
        rg = meta.row_group(g)
        st = {k: rg.column(i).statistics for k, i in idx.items()}
        out.append([st["xmin"].min, st["ymin"].min, st["xmax"].max, st["ymax"].max])
    return out


def latest():
    x = get(f"{BASE}/?list-type=2&prefix=release/&delimiter=/").decode()
    return sorted(re.findall(r"<Prefix>release/([^<]+)/</Prefix>", x))[-1]


def hits(box, b):
    return not (box[2] < b["w"] or box[0] > b["e"] or box[3] < b["s"] or box[1] > b["n"])


def tags(t, r):
    name = (r.get("names") or {}).get("primary")
    base = {"name": name} if name else {}
    sub, cls = r.get("subtype"), r.get("class")
    if t == "buildings/building":
        base["building"] = cls or sub or "yes"
        if r.get("num_floors"):
            base["building:levels"] = r["num_floors"]
        if r.get("height"):
            base["height"] = r["height"]
        return base
    if t == "transportation/segment":
        if sub == "rail":
            base["railway"] = "rail"
        elif sub == "water":
            return None
        else:
            base["highway"] = cls or "unclassified"
        flags = [v for f in (r.get("road_flags") or []) for v in (f.get("values") or [])]
        if "is_bridge" in flags:
            base["bridge"] = "yes"
        if "is_tunnel" in flags:
            base["tunnel"] = "yes"
        return base
    if t == "base/water":
        base["natural"] = "water"
        base["water"] = sub or cls or "water"
        if sub in ("river", "stream", "canal", "drain"):
            base["waterway"] = sub
        return base
    if t in ("base/land", "base/land_use"):
        key = {"forest": "wood", "wood": "wood", "sand": "sand", "beach": "beach", "grass": "grassland", "meadow": "grassland",
               "scrub": "scrub", "park": "park", "garden": "garden", "pitch": "pitch", "playground": "playground",
               "recreation_ground": "park", "cemetery": "grassland", "golf_course": "park", "village_green": "park"}
        k = key.get(cls) or key.get(sub)
        if t == "base/land" and cls == "tree":
            return {"natural": "tree"}
        if not k:
            return None
        base["natural" if k in ("wood", "sand", "beach", "grassland", "scrub") else "leisure"] = k
        return base
    if t == "base/infrastructure":
        m = {"pier": ("man_made", "pier"), "breakwater": ("man_made", "breakwater"), "bench": ("amenity", "bench"),
             "bus_stop": ("highway", "bus_stop"), "street_lamp": ("highway", "street_lamp"), "vending_machine": ("amenity", "vending_machine"),
             "waste_basket": ("amenity", "waste_basket"), "parking": ("amenity", "parking")}
        if cls in m:
            base[m[cls][0]] = m[cls][1]
            return base
    return None


def element(t, r, i, p):
    """장소 상자(조금 넉넉히)로 잘라 OSM 모양 요소로. 바다처럼 큰 면도 상자 안 조각만 남음"""
    tg = tags(t, r)
    if tg is None:
        return []
    mx, my = (p["e"] - p["w"]) * 0.03, (p["n"] - p["s"]) * 0.03
    g = wkb.loads(r["geometry"]).intersection(sbox(p["w"] - mx, p["s"] - my, p["e"] + mx, p["n"] + my))
    if g.is_empty:
        return []
    if g.geom_type == "GeometryCollection" or g.geom_type == "MultiLineString":
        return [e for k, part in enumerate(g.geoms) for e in element_geom(tg, part, f"{i}-{k}")]
    return element_geom(tg, g, i)


def element_geom(tg, g, i):
    ll = lambda cs: [{"lat": round(y, 7), "lon": round(x, 7)} for x, y in cs]
    if g.geom_type == "Point":
        return [{"type": "node", "lat": g.y, "lon": g.x, "tags": tg}]
    if g.geom_type in ("LineString", "LinearRing"):
        return [{"type": "way", "id": i, "geometry": ll(g.coords), "tags": tg}]
    polys = list(g.geoms) if g.geom_type == "MultiPolygon" else [g] if g.geom_type == "Polygon" else []
    out = []
    for k, p in enumerate(polys):
        ring = ll(p.exterior.coords)
        out.append({"type": "way", "id": f"{i}-{k}", "closed": True, "geometry": ring, "tags": tg})
        for h in p.interiors if tg.get("natural") == "water" or tg.get("leisure") else []:
            out.append({"type": "way", "id": f"{i}-{k}h", "closed": True, "geometry": ll(h.coords), "tags": {"hole": "yes"}})
    return out


def main():
    want = sys.argv[1:]
    ps = [p for p in places() if not want or p["id"] in want]
    os.makedirs(CACHE, exist_ok=True)
    release = latest()
    ipath = os.path.join(CACHE, f"index-{release}.json")
    index = json.load(open(ipath)) if os.path.exists(ipath) else {}
    for t in TYPES:
        if t in index:
            continue
        files = listing(release, t)
        print(f"{t}: 파일 {len(files)}개 범위 읽는 중…", flush=True)
        with ThreadPoolExecutor(16) as ex:
            gs = list(ex.map(lambda f: groups(*f), files))
        index[t] = [[k, s, g] for (k, s), g in zip(files, gs)]
        json.dump(index, open(ipath, "w"))
    out = {p["id"]: [] for p in ps}
    for t in TYPES:
        for key, size, gs in index[t]:
            sel = [g for g, box in enumerate(gs) if any(hits(box, p) for p in ps)]
            if not sel:
                continue
            f = pq.ParquetFile(Remote(f"{BASE}/{key}", size))
            cols = [c for c in ["id", "geometry", "bbox", "names", "subtype", "class", "height", "num_floors", "road_flags"] if c in f.schema_arrow.names]
            rows = f.read_row_groups(sel, columns=cols).to_pylist()
            for r in rows:
                b = r["bbox"]
                for p in ps:
                    if hits([b["xmin"], b["ymin"], b["xmax"], b["ymax"]], p):
                        out[p["id"]].extend(element(t, r, r["id"], p))
            print(f"  {t} {key[-40:]}: 묶음 {len(sel)}개", flush=True)
    for pid, els in out.items():
        json.dump({"elements": els}, open(os.path.join(CACHE, f"{pid}.json"), "w"))
        print(f"{pid}: 요소 {len(els)}개")


if __name__ == "__main__":
    main()
