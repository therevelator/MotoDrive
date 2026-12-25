// @ts-nocheck (rulat doar cu Node, nu face parte din aplicație)
// Verifică textele (motocicletă în loc de mașină, numele aplicației) și configurația.
// node --experimental-strip-types tools/moto/check_moto.mts
import { readFileSync } from 'node:fs'
import { en } from '../../src/i18n/en.ts'
import { motoText as text2 } from '../../src/i18n/moto.ts'
import { APP_NAME as APP } from '../../src/lib/variant.ts'

const motoText = (ro, t) => text2(ro, t, APP)

let bad = 0
const ok = (c, what, extra = '') => {
  if (!c) bad++
  console.log(c ? 'ok ' : 'RĂU', what, extra)
}
const both = (ro) => [motoText(ro, ro), motoText(ro, en[ro])].join(' | ')
const is = (ro, want) => ok(both(ro) === want, want, both(ro) === want ? '' : `<- ${both(ro)}`)

is('Înapoi la mașină', 'Înapoi la motocicletă | Back to the bike')
is('Înclinarea mașinii', 'Înclinarea motocicletei | Bike tilt')
is('Mașina (OBD-II)', 'Motocicleta (OBD-II) | Bike (OBD-II)')
is('IronGate Drive are nevoie de cameră', `${APP} are nevoie de cameră | ${APP} needs the camera`)

const params = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join()
const all = Object.entries(en)
ok(all.every(([ro, e]) => params(motoText(ro, ro)) === params(ro) && params(motoText(ro, e)) === params(e)), 'parametrii {…} rămân neatinși')
ok(all.every(([ro, e]) => !/IronGate Drive/.test(motoText(ro, ro) + motoText(ro, e))), 'niciun text cu numele celeilalte aplicații')
const others = all.filter(([ro]) => /altor mașini/.test(ro))
ok(others.length && others.every(([ro, e]) => motoText(ro, e) === e), 'mașinile celorlalți rămân mașini', `${others.length} texte`)

const root = new URL('../../', import.meta.url)
const text = readFileSync(new URL('app.json', root), 'utf8') + readFileSync(new URL('locales/ro.json', root), 'utf8')
const c = JSON.parse(readFileSync(new URL('app.json', root), 'utf8')).expo
ok(c.name === APP && !/IronGate Drive/.test(text), 'numele, peste tot în configurație')
ok(c.android.package === c.ios.bundleIdentifier && c.android.package !== 'com.dashcam.app', 'alt id decât IronGate Drive', c.android.package)
ok(!text.includes('dashcam.parking'), 'fără scurtătura Parcare')

console.log(bad ? `${bad} probleme` : 'totul e în regulă')
process.exit(bad ? 1 : 0)
