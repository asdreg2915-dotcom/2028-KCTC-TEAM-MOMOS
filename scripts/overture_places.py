"""산책 지도 가게 이름 받기: Overture Maps places(공개 데이터, CDLA)에서 장소 둘레의 가게 · 식당 · 카페 이름과 자리를
.cache/overture/<장소>-places.json 에 [{n, c(분류), lat, lon}] 로 쓴다 → scripts/osm-build.mjs 가 건물에 간판으로 붙임.
카카오 · 네이버 장소 데이터는 저장 · 2차 제작이 안 되어 쓰지 않는다.
쓰는 법: python3 scripts/overture_places.py [장소 id ...]   (건물 등을 받은 같은 release 를 씀)
"""
import glob, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import pyarrow.parquet as pq
from overture_fetch import BASE, CACHE, Remote, groups, hits, listing, places

T = "places/place"


def main():
    want = sys.argv[1:]
    ps = [p for p in places() if not want or p["id"] in want]
    ipath = sorted(glob.glob(os.path.join(CACHE, "index-*.json")))[-1]
    release = os.path.basename(ipath)[6:-5]
    index = json.load(open(ipath))
    if T not in index:
        files = listing(release, T)
        print(f"{T}: 파일 {len(files)}개 범위 읽는 중…", flush=True)
        with ThreadPoolExecutor(16) as ex:
            gs = list(ex.map(lambda f: groups(*f), files))
        index[T] = [[k, s, g] for (k, s), g in zip(files, gs)]
        json.dump(index, open(ipath, "w"))
    out = {p["id"]: [] for p in ps}
    for key, size, gs in index[T]:
        sel = [g for g, box in enumerate(gs) if any(hits(box, p) for p in ps)]
        if not sel:
            continue
        f = pq.ParquetFile(Remote(f"{BASE}/{key}", size))
        rows = f.read_row_groups(sel, columns=["bbox", "names", "categories", "confidence"]).to_pylist()
        for r in rows:
            n = (r.get("names") or {}).get("primary")
            if not n or (r.get("confidence") or 0) < 0.5:
                continue
            b = r["bbox"]
            for p in ps:
                if hits([b["xmin"], b["ymin"], b["xmax"], b["ymax"]], p):
                    out[p["id"]].append({"n": n, "c": (r.get("categories") or {}).get("primary") or "", "lat": b["ymin"], "lon": b["xmin"]})
        print(f"  {key[-40:]}: 묶음 {len(sel)}개", flush=True)
    for pid, items in out.items():
        json.dump(items, open(os.path.join(CACHE, f"{pid}-places.json"), "w"), ensure_ascii=False)
        print(f"{pid}: 가게 {len(items)}곳")


if __name__ == "__main__":
    main()
