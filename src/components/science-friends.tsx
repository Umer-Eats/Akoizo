type Kind =
  'flower' | 'planet' | 'atom' | 'sun' | 'sprout' | 'cloud' | 'mushroom' | 'drop' | 'peach';
export function Friend({ kind = 'flower' }: { kind?: Kind }) {
  return (
    <svg className="bloom-friend" viewBox="-170 -110 340 220" aria-hidden="true">
      {[
        [-138, 23],
        [-105, -71],
        [115, 65],
        [140, -35],
        [86, -94],
        [-90, 87],
      ].map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={(i % 3) + 3}
          fill={['#ffc397', '#9ce2cc', '#b6ccff'][i % 3]}
        />
      ))}
      <Creature kind={kind} />
    </svg>
  );
}
function Creature({ kind }: { kind: Kind }) {
  return (
    <g>
      {kind === 'cloud' && (
        <g fill="#b9e5ff">
          <circle cx="-54" cy="10" r="42" />
          <circle cx="53" cy="7" r="46" />
          <circle cy="-36" r="42" />
        </g>
      )}
      {kind === 'drop' && <path fill="#8ae1e5" d="M-52 -27 Q-34 -55 0 -99 Q27 -61 52 -27Z" />}
      {kind === 'peach' && (
        <g>
          <path d="M0 -38Q-25 -88 44 -96Q52 -55 0 -38" fill="#83c595" />
          <ellipse rx="44" ry="53" cx="-23" fill="#ffbba8" />
          <ellipse rx="44" ry="53" cx="23" fill="#ffbba8" />
        </g>
      )}
      {kind === 'flower' &&
        Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cy="-58" r="43" transform={`rotate(${i * 45})`} fill="#e1d0ff" />
        ))}
      {kind === 'sun' &&
        Array.from({ length: 10 }, (_, i) => (
          <rect
            key={i}
            x="-6"
            y="-100"
            width="12"
            height="24"
            rx="6"
            transform={`rotate(${i * 36})`}
            fill="#ffbd79"
          />
        ))}
      {(kind === 'atom' || kind === 'planet') &&
        [-40, 0, 40].map((angle, i) => (
          <ellipse
            key={i}
            rx={105 + i * 15}
            ry={kind === 'atom' ? 42 : 65}
            transform={`rotate(${angle - 15})`}
            fill="none"
            stroke={kind === 'atom' ? '#88dac7' : '#ced5f5'}
            strokeWidth="3"
          />
        ))}
      {kind === 'planet' && (
        <>
          <circle cx="-103" cy="-24" r="20" fill="#e0cafa" />
          <circle cx="108" cy="43" r="26" fill="#ffe6a0" />
        </>
      )}
      {kind === 'sprout' && (
        <path
          d="M0 -42Q-80 -33 -76 -90Q-12 -104 0 -42Q16 -103 78 -93Q72 -32 0 -42"
          fill="#71c9a3"
        />
      )}
      <circle
        r={kind === 'flower' ? 53 : 60}
        fill={
          {
            cloud: '#b9e5ff',
            mushroom: '#ffedc6',
            drop: '#8ae1e5',
            peach: '#ffbba8',
            planet: '#ffd0df',
            flower: '#fff1ac',
            sun: '#ffdf89',
            atom: '#ffd2af',
            sprout: '#b6edcf',
          }[kind]
        }
      />
      {kind === 'mushroom' && (
        <g>
          <path
            d="M-86 -30Q-84 -98 0 -99Q76 -101 86 -30Q86 -16 0 -26Q-86 -16 -86 -30"
            fill="#ff9383"
          />
          <g fill="#ffdfbb">
            <circle cx="-48" cy="-53" r="11" />
            <circle cx="39" cy="-67" r="13" />
            <circle cy="-48" r="7" />
          </g>
        </g>
      )}
      {kind !== 'flower' && (
        <g fill="#ec8693" opacity=".42">
          <ellipse cx="-38" cy="12" rx="10" ry="6" />
          <ellipse cx="38" cy="12" rx="10" ry="6" />
        </g>
      )}
      <path
        d={
          kind === 'cloud' || kind === 'peach'
            ? 'M-33 0Q-23 -17 -13 0M13 0Q23 -17 33 0'
            : 'M-23 -12v12 M23 -12v12'
        }
        stroke="#191c2c"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M-11 11Q0 26 11 11"
        fill="none"
        stroke="#191c2c"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  );
}
function Leaves({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path fill="#45958a" d="M0 0Q-70 -29 -61 -60Q-23 -60 0 0 M0 0Q-18 -91 6 -108Q36 -86 0 0" />
      <path fill="#7bc5a3" d="M0 0Q12 -78 51 -73Q55 -36 0 0 M0 0Q-51 -41 -77 -27Q-71 -3 0 0" />
      <path fill="#c4e79f" d="M0 0Q-38 -57 -25 -77Q4 -65 0 0 M0 0Q36 -40 61 -25Q48 1 0 0" />
    </g>
  );
}
export function Valley() {
  return (
    <svg aria-hidden="true" className="bloom-valley" viewBox="0 0 1500 300">
      <path
        fill="#dfebfa"
        d="M0 280V49L181 167L310 121L496 227L717 195L919 213L1111 128L1200 163L1380 54L1500 150V300Z"
      />
      <path
        fill="#b2d9e3"
        d="M0 240L220 105 360 208 543 253 702 222 947 260 1135 180 1242 204 1407 64 1500 21V300H0Z"
      />
      <path fill="#b3dbad" d="M0 179Q211 134 545 214Q715 171 967 216Q1330 114 1500 177V300H0Z" />
      <path fill="#f7e6bf" d="M716 300Q976 238 719 218Q887 235 845 251L1021 300" />
      <path
        fill="#77b8a0"
        d="M0 164Q215 159 416 251Q496 231 710 300H0ZM1500 120Q1286 128 1187 227Q996 238 956 300H1500Z"
      />
      <path
        fill="#6386ac"
        d="M0 18L90 58 158 191 242 221 294 300H0ZM1500 5L1414 70 1336 212 1223 229 1157 300H1500Z"
      />
      <path fill="#476186" d="M0 93L103 233 178 251 223 300H0ZM1500 45L1440 236 1310 300H1500Z" />
      <path
        fill="#87c4a1"
        d="M0 15Q78 12 114 84L74 80Q75 153 41 89Q15 176 0 125ZM1500 0Q1393 32 1379 102L1413 87Q1427 144 1456 80Q1473 126 1500 110Z"
      />
      <Leaves x={273} y={279} />
      <Leaves x={1218} y={293} size={1.36} />
      <Leaves x={983} y={225} size={0.49} />
      <Leaves x={463} y={244} size={0.6} />
      <g transform="translate(733 149) scale(.75)">
        <ellipse cy="85" rx="115" ry="16" fill="#92bd91" />
        <Creature kind="flower" />
      </g>
      <g transform="translate(151 221) rotate(-10) scale(.87)">
        <Creature kind="mushroom" />
      </g>
      <g transform="translate(1344 220) rotate(12)">
        <Creature kind="drop" />
      </g>
      <g transform="translate(1081 235) scale(.62)">
        <Creature kind="sprout" />
      </g>
      <g transform="translate(370 241) scale(.7)">
        <Creature kind="peach" />
      </g>
      <Leaves x={30} y={312} />
      <Leaves x={1470} y={328} size={1.32} />
      <g fill="#fff0ae">
        {[303, 340, 552, 569, 635, 905, 1158, 1169].map((x, i) => (
          <circle key={x} cx={x} cy={242 + (i % 3) * 16} r={(i % 3) + 3} />
        ))}
      </g>
    </svg>
  );
}

export function StudyScene({ space = false }: { space?: boolean }) {
  return (
    <svg className="study-scene" aria-hidden="true" viewBox="0 0 520 295">
      <g transform="translate(425 54) scale(.46)">
        <Creature kind={space ? 'planet' : 'cloud'} />
      </g>
      <path
        fill="#deecfb"
        d="M5 223Q71 93 155 173L222 144Q336 66 506 212Q455 282 286 281Q79 290 5 223"
      />
      <path fill="#a5d8c1" d="M5 223Q80 157 244 209Q412 144 506 212Q455 282 286 281Q79 290 5 223" />
      <path fill="#cfe9ad" d="M47 247Q205 181 474 242Q404 291 168 279Q86 267 47 247" />
      <Leaves x={76} y={241} size={0.7} />
      <Leaves x={452} y={238} size={0.75} />
      <g transform="translate(243 111)">
        <Creature kind={space ? 'planet' : 'flower'} />
      </g>
      <g transform="translate(124 209) scale(.65) rotate(-8)">
        <Creature kind={space ? 'mushroom' : 'sprout'} />
      </g>
      <g transform="translate(379 204) scale(.76) rotate(9)">
        <Creature kind={space ? 'drop' : 'peach'} />
      </g>
      <path
        d="M169 208Q214 190 249 216Q284 191 331 208L322 258Q277 248 249 266Q216 246 179 258Z"
        fill="#7477d6"
      />
      <path
        d="M177 201Q217 190 249 212Q282 189 323 201L313 249Q280 239 249 258Q215 240 186 249Z"
        fill="#fffef2"
      />
      <path
        d="M249 212V257M198 216L229 221M268 222L300 215M201 229L226 233M269 234L289 230"
        stroke="#b1b1e5"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M85 46Q88 62 102 65Q89 67 85 84Q81 68 67 65Q82 60 85 46M340 19Q342 31 352 33Q343 36 340 46Q337 36 328 33Q337 31 340 19"
        fill="#ffca6d"
      />
    </svg>
  );
}
