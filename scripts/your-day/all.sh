cd /home/claude/shop
R(){ env/bin/python shop.py $1 $2 $3 $4 /home/claude/shop/out/$5.exr 2>&1 | grep -E "^RENDER|Error"; }
R wide base 1600 56 W_base
R tall base 900 44 T_base
R tall candle 900 14 T_candle
for i in $(seq 0 11); do x=$(python3 -c "print(8-$i*16/11)"); R wide car:$x 480 14 W_car$i; R tall car:$x 270 14 T_car$i; done
env/bin/python room.py 1600 44 /home/claude/shop/out/room.exr 2>&1 | grep -E 'RENDER ok|Error'
echo ALLDONE
