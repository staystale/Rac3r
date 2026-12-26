#!/bin/bash
# runs a node command with the owner's link switches (q6 list) as env vars, plus the extras given in EXTRA
Q=$(cat C:/Users/Admin/AppData/Local/Temp/claude/s/184917757488/scratchpad/q6.txt)
IFS='&' read -ra PAIRS <<< "$Q"
for p in "${PAIRS[@]}"; do k="${p%%=*}"; v="${p#*=}"; export "$(echo $k | tr a-z A-Z)=$v"; done
for p in $(echo "$EXTRA" | tr ',' ' '); do k="${p%%=*}"; v="${p#*=}"; export "$(echo $k | tr a-z A-Z)=$v"; done
exec "$@"
