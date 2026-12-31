cd /home/claude/shop
for m in morning day dusk night; do env/bin/python film2.py wide $m out/F_${m}_wide; done
while ! grep -q "VIEW tall" out/jall.log; do sleep 5; done
for m in morning day dusk night; do env/bin/python film2.py tall $m out/F_${m}_tall; done
while ! grep -q ALLDONE out/jall.log; do sleep 5; done
echo CUTDONE
