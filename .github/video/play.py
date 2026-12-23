import math, time
from phone import Phone

p = Phone('com.oopsgames.notmyvase')
p.launch()
p.wait('DRAG DOWN TO PUSH')
time.sleep(20)
p.shot('1-shelf')
p.record()
time.sleep(1)
for n in range(3):
    p.wait('DRAG DOWN TO PUSH')
    time.sleep(0.6)
    p.mark(f'push {n + 1}')
    x, y = p.w * 0.45, p.h * 0.36
    edge = y + p.h * 0.255
    # The flick has to land on the green a second after the edge, too soon for a second command.
    p.move([(0, x, y), (0.7, x, edge), (1.6, x, edge), (1.66, x + p.w * 0.3, edge)])
    p.mark('falling')
    p.move([(0, p.w / 2, p.h * 0.6)] + [(i * 0.05, p.w * (0.5 + 0.2 * math.sin(i * 0.05 * 2.2)), p.h * 0.6) for i in range(1, 90)])
    if n == 0:
        p.shot('2-fall')
    p.wait('DAMAGE BILL')
    p.mark('landed')
    time.sleep(1.6)
    p.shot(f'3-landed-{n + 1}')
    p.tap(p.w * 0.5, p.h * 0.6)
p.wait('AGAIN')
time.sleep(1.5)
p.shot('4-result')
p.stop()
