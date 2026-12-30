cd /home/claude/shop
for i in $(seq 0 55); do x=$(python3 -c "print(8-$i*16/55)")
for v in "wide 480 W" "tall 270 T"; do set -- $v; env/bin/python shop.py $1 car:$x $2 12 /home/claude/shop/out/$3_car$i.exr >/dev/null 2>&1; done; echo CAR $i; done
echo CARSDONE
