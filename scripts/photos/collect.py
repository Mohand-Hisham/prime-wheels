# lists the finished layers for the app
import json, glob

m = {}
B = "out/"
for f in sorted(glob.glob(B + "*.json")):
    n = f[len(B) : -5]
    for v, e in json.load(open(f))["views"].items():
        m[f"cars/{n}/{v}"] = e
json.dump(m, open("../../../src/lib/configurator/photos.json", "w"))
