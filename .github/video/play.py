import math, time
from phone import Phone

p = Phone('com.oopsgames.notmyvase')
p.launch()
p.wait('DRAG DOWN TO PUSH')
time.sleep(20)
p.shot('1-shelf')
p.clock(50)
p.record()
p.start()
for n in range(3):
    p.wait('DRAG DOWN TO PUSH', 1800)
    p.rest(0.3)
    p.mark(f'push {n + 1}')
    x, y = p.w * 0.45, p.h * 0.36
    edge = y + p.h * 0.255
    # The flick has to land on the green a second after the edge, and the finger steers on without letting go.
    path = [(0, x, y), (0.7, x, edge), (1.6, x, edge), (1.66, x + p.w * 0.3, edge), (2.2, x + p.w * 0.3, edge)]
    path += [(2.2 + 0.35 * i, p.w * (0.5 + 0.2 * math.cos(0.35 * i * 2.2)), edge) for i in range(1, 12)]
    p.move(path)
    p.mark('steered')
    if n == 0:
        p.shot('2-fall')
    p.wait('DAMAGE BILL', 1800)
    p.mark('landed')
    p.rest(1)
    p.shot(f'3-landed-{n + 1}')
    p.tap(p.w * 0.5, p.h * 0.6)
p.wait('AGAIN', 1800)
p.mark('result')
p.rest(0.8)
p.shot('4-result')
p.stop()
