#!/bin/sh
set -eu
out=flow-003-site
mkdir -p "$out/spatial/studio-003" "$out/prototypes/engine"
cp spatial/flow-003.html "$out/index.html"
cp spatial/studio-003/index.html spatial/studio-003/studio.css spatial/studio-003/studio.js spatial/studio-003/specimen.js "$out/spatial/studio-003/"
cp prototypes/engine/masterpiece-074.js "$out/prototypes/engine/"
