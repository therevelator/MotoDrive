"""python3 tools/e2e/run.py moto app.apk out"""
import re, sys, time
from driver import App, PKG, part, sh


def moto(a):
    """IronGate Moto: aplicația trăiește doar în Offroad"""
    seen = []
    look = lambda: seen.extend(a.texts())
    size = lambda: sum(x[1] for x in a.clips())
    a.start(); a.wait('Choose your language', 40); a.tap('^Română$'); a.tap('^Continuă$')
    allow = r'(?i)^(while using the app|allow|allow all)$'
    end, calm = time.time() + 150, 0
    while time.time() < end and calm < 3:
        if a.find(allow): a.tap(allow, 1); calm = 0
        elif a.find('^Stare sistem$'): look(); a.scroll_to('^Continuă$'); a.tap('^Continuă$', 3); calm = 0
        else: calm = calm + 1 if a.find('^Traseu$') else 0
        time.sleep(2)
    a.check(bool(a.wait('^Traseu$', 25)), 'se deschide direct pe Offroad'); time.sleep(6); look()
    a.shot('prima-data'); a.tap('^Închide$', must=False, sec=2); time.sleep(2); a.shot('acasa'); look()
    a.check(not a.clips(), 'la deschidere nu filmează nimic')
    a.check(bool(a.find('^Meniu$')) and not a.find('Ieși din Offroad'), 'sus e Meniu, nu Ieși')

    def ride(name):
        n0 = size(); a.tap('^Traseu$'); a.gps.kmh = 40; time.sleep(25); a.shot(name); look()
        a.check(bool(a.find('^Încheie$')), f'{name}: traseul e pornit')
        a.check(size() > n0 and all(x[0].startswith('OffRoad_') for x in a.clips()), f'{name}: filmează, cu OffRoad_ în nume')
    def finish(name):
        a.gps.kmh = 0; a.tap('^Încheie$'); time.sleep(2); a.tap('(?i)^încheie$'); time.sleep(20); a.shot(f'{name}-rezumat'); a.say(a.texts()); look()
        a.back(); time.sleep(3); n0 = size(); time.sleep(12); a.shot(f'{name}-dupa')
        a.check(size() == n0, f'{name}: după Finish nu mai filmează')
        a.check(bool(a.wait('^Traseu$', 10)), f'{name}: după Finish rămâne pe Offroad, gata de alt traseu')

    ride('traseu-1'); a.land(True); time.sleep(2); a.shot('landscape'); a.land(False)
    a.tap('^Meniu$'); time.sleep(3); a.shot('meniu'); menu = a.texts(); a.say(menu)
    w, h = a.d.window_size()
    for _ in range(5): sh(f'input swipe {w//2} {int(h*.75)} {w//2} {int(h*.35)} 300'); time.sleep(.8); menu += a.texts()
    a.shot('meniu-jos'); seen.extend(menu)
    a.check('Trasee și clipuri' in menu, 'meniul are Trasee și clipuri')
    road = [t for t in menu if t in ('Panou de bord', 'Condus', 'Alerte la condus', 'Semne de circulație', 'Limite de viteză din hartă', 'Parcare', 'Supraveghere', 'Călătorii', 'Scor șofer', 'Gropi')]
    a.check(not road, f'meniul nu are pagini de șosea {road}')
    a.back(); time.sleep(3); a.check(bool(a.wait('^Încheie$', 10)), 'Înapoi din meniu duce la traseul în curs')
    finish('traseu-1')
    a.tap('^Meniu$'); a.tap('^Trasee și clipuri$'); time.sleep(4); a.shot('trasee-si-clipuri'); a.say(a.texts()); look()
    a.back(); a.back(); a.wait('^Traseu$', 10)
    a.gps.hdg = 90; ride('traseu-2')
    # aplicația închisă pe drum: traseul rămâne deschis, dar filmarea n-o pornește singură
    a.stop(); time.sleep(2); a.start(); a.check(bool(a.wait('^Încheie$', 40)), 'după o închidere forțată traseul e tot deschis')
    n0 = size(); time.sleep(12); a.check(size() == n0, 'după redeschidere nu filmează singur')
    a.gps.kmh = 40; time.sleep(12); finish('traseu-2')
    a.back(); time.sleep(3); a.check(PKG not in sh('dumpsys activity activities | grep -m1 -i ResumedActivity'), 'fără traseu, Înapoi iese din aplicație')
    a.start(); time.sleep(4)
    car = sorted({t for t in seen if re.search(r'(?i)mașin|IronGate Drive', t)}); a.check(not car, f'niciun text despre mașină {car}')


SUITES = {'moto': [moto]}
if __name__ == '__main__':
    suite, apk, out = sys.argv[1:4]
    a = App(apk, out)
    for fn in SUITES[suite]:
        part(a, fn)
    a.end()
