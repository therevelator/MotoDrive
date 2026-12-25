import { memo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, ClipPath, Defs, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { CAUTION, tiltLevel } from '../../lib/offroadCore'
import { colors } from '../ui'
import { MotoRear, MotoSide } from './MotoArt'

const TONE = [colors.green, colors.orange, colors.red]
/** cât arată arcul în fiecare parte */
const SPAN = 50

const arc = (from: number, to: number, r: number) => {
  // unghiuri față de orizontală, în dreapta și (oglindit) în stânga
  const p = (d: number) => `${(100 + r * Math.cos((d * Math.PI) / 180)).toFixed(1)},${(78 + r * Math.sin((d * Math.PI) / 180)).toFixed(1)}`
  return `M${p(from)}A${r},${r} 0 0 1 ${p(to)}`
}

/** pământul de sub roți: se înclină odată cu mașina */
const GROUND = 114

/** Un cadran de înclinare: mașina se înclină ca în realitate, arcul arată limita aleasă. */
export const Inclinometer = memo(function Inclinometer({
  kind,
  deg,
  limit,
  label,
  note,
  width,
}: {
  kind: 'roll' | 'pitch'
  deg: number | null
  limit: number
  label: string
  /** în ce parte e înclinată, în cuvinte */
  note: string
  width: number
}) {
  const tone = deg == null ? colors.muted : TONE[tiltLevel(deg, limit)]
  // din spate, dreapta în jos = în sensul acelor de ceas; din lateral, botul (dreapta) sus = invers
  const turn = deg == null ? 0 : kind === 'roll' ? deg : -deg
  const lim = Math.min(SPAN, limit)
  const zones: [number, number, string][] = [
    [0, lim * CAUTION, TONE[0]],
    [lim * CAUTION, lim, TONE[1]],
    [lim, SPAN, TONE[2]],
  ]
  const half = [...zones.map(([a, b, c]) => [a, b, c] as const), ...zones.map(([a, b, c]) => [-b, -a, c] as const)].filter(([a, b]) => b > a)
  return (
    <View style={[st.box, { width, borderColor: deg != null && tiltLevel(deg, limit) ? tone : colors.border }]}>
      <View style={st.top}>
        <View style={{ flex: 1 }}>
          <Text style={st.label}>{label}</Text>
          <Text style={st.note} numberOfLines={1}>
            {note}
          </Text>
        </View>
        <Text style={[st.deg, { color: tone }]}>{deg == null ? '—' : `${Math.round(Math.abs(deg))}°`}</Text>
      </View>
      <Svg width={width - 16} height={((width - 16) * 156) / 200} viewBox="0 0 200 156">
        <Defs>
          <ClipPath id={`${kind}Dial`}>
            <Circle cx={100} cy={78} r={80} />
          </ClipPath>
          <LinearGradient id={kind === 'roll' ? 'rearBody' : 'sideBody'} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#f3f5f8" />
            <Stop offset="0.55" stopColor="#c9ced6" />
            <Stop offset="1" stopColor="#8e96a1" />
          </LinearGradient>
          <LinearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#4d5f70" />
            <Stop offset="1" stopColor="#1a2027" />
          </LinearGradient>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1b2129" />
            <Stop offset="1" stopColor="#3a4653" />
          </LinearGradient>
          <LinearGradient id="soil" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#8a6238" />
            <Stop offset="0.35" stopColor="#4d3822" />
            <Stop offset="1" stopColor="#241b12" />
          </LinearGradient>
        </Defs>
        <G clipPath={`url(#${kind}Dial)`}>
          <Rect x={18} y={-4} width={164} height={164} fill="url(#sky)" />
          {/* orizontul real, nemișcat */}
          <Line x1={20} y1={78} x2={180} y2={78} stroke="#fff" strokeWidth={1} strokeDasharray="4 5" opacity={0.35} />
          <G transform={`rotate(${turn.toFixed(1)} 100 78)`} opacity={deg == null ? 0.4 : 1}>
            <Rect x={-40} y={GROUND} width={280} height={160} fill="url(#soil)" />
            <Line x1={-40} y1={GROUND} x2={240} y2={GROUND} stroke="#b98a55" strokeWidth={1.6} />
            {kind === 'roll' ? <MotoRear /> : <MotoSide />}
          </G>
        </G>
        {[0, 180].map((side) => (
          <G key={side} transform={`rotate(${side} 100 78)`}>
            {half.map(([a, b, c]) => (
              <Path key={`${a}`} d={arc(a, b, 88)} stroke={c} strokeWidth={6} fill="none" opacity={0.85} />
            ))}
          </G>
        ))}
        {/* acul de pe arc: cât e înclinată */}
        <G transform={`rotate(${turn.toFixed(1)} 100 78)`} opacity={deg == null ? 0 : 1}>
          <Path d="M5,78L20,70V86ZM195,78L180,70V86Z" fill={tone} stroke="#14161a" strokeWidth={1.5} strokeLinejoin="round" />
        </G>
      </Svg>
    </View>
  )
})

const st = StyleSheet.create({
  box: { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1.5, padding: 6, alignItems: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', paddingHorizontal: 6 },
  label: { color: colors.text, fontSize: 13, fontWeight: '700' },
  deg: { fontSize: 34, fontWeight: '800', lineHeight: 38, fontVariant: ['tabular-nums'] },
  note: { color: colors.muted, fontSize: 12 },
})
