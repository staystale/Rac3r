cd C:/Users/Admin/Desktop/G/rac3r/.claude/worktrees/turini2
Q='[out:json][timeout:90];way["highway"~"^(unclassified|track|tertiary|secondary|residential|service)$"](61.70,24.90,61.84,25.12);out geom;'
for i in 1 2 3 4 5 6 7 8 9 10; do
  for url in https://overpass-api.de/api/interpreter https://overpass.kumi.systems/api/interpreter https://overpass.private.coffee/api/interpreter; do
    curl -s -m 100 -A "rac3r-mapdata/1.0 (game level tracing)" "$url" --data-urlencode "data=$Q" -o tools/scratch/_ouni.json
    if head -c 300 tools/scratch/_ouni.json | grep -q '"elements"'; then echo ok $url > tools/scratch/_ov.done; exit 0; fi
  done
  sleep $((i*15))
done
echo fail > tools/scratch/_ov.done
