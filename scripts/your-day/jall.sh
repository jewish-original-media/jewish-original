cd /home/claude/shop
R(){ env/bin/python jeru.py "$@" 2>&1 | grep -E "^RENDER|Error:"; }
O=/home/claude/shop/out
for v in "wide 1600 480 W" "tall 900 270 T"; do set -- $v
R $1 lamp $2 48 $O/J$4_lamp.exr; R $1 sky $2 30 $O/J$4_sky.exr
for s in sunm sund; do R $1 $s $2 30 $O/J$4_$s.exr --nogob; R $1 $s $3 14 $O/J$4_${s}_full.exr --nogob; for i in $(seq 0 15); do R $1 $s $3 10 $O/J$4_${s}_$i.exr --pose $(python3 -c "print($i/16)"); done; done
R $1 candle $2 12 $O/J$4_candle.exr; R $1 mask $2 4 $O/J$4_mask.exr
echo VIEW $1 DONE; done
env/bin/python room.py 1600 44 $O/room_night.exr 2>&1 | grep -E "RENDER ok|Error"
echo ALLDONE
