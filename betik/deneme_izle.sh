#!/bin/bash
# GitHub denemesinin sonucu: bash deneme_izle.sh <çalışma no>  (işler + denetim notları)
D=repos/terrazi/akil-hocasi; gh api "$D/actions/runs/$1/jobs" --jq '.jobs[]|[.id,.name,.status,.conclusion,([.steps[]?|select(.conclusion=="failure")|.name]|join(","))]|@tsv'
for i in $(gh api "$D/actions/runs/$1/jobs" --jq '.jobs[]|select(.status=="completed")|.id'); do gh api "$D/check-runs/$i/annotations" --jq '.[]|"[\(.annotation_level)] \(.title // ""): \(.message)"' | cut -c1-${2:-1500}; done
