import { asset } from './lib.jsx';
import { floors } from './routes.js';

// Two walnut lift doors with a brass inlay, and the floor dial above them.
const Inlay = () => (
  <svg viewBox="0 0 300 900" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
    <g fill="none" stroke="url(#brass)" strokeWidth="3">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path key={i} d={`M0 ${450 - 60 - i * 34}A${60 + i * 34} ${60 + i * 34} 0 0 1 0 ${450 + 60 + i * 34}`} strokeWidth={i % 2 ? 1.5 : 4} />
      ))}
      {[...Array(9)].map((_, i) => {
        const a = ((i + 0.5) / 9 - 0.5) * Math.PI;
        return <path key={i} d={`M${Math.cos(a) * 62} ${450 + Math.sin(a) * 62}L${Math.cos(a) * 262} ${450 + Math.sin(a) * 262}`} strokeWidth="2" />;
      })}
      <path d="M20 0v150h36v36h36v36h36M20 900V750h36v-36h36v-36h36M40 0v130h36v36h36v36h36M40 900V770h36v-36h36v-36h36" />
      <path d="M268 0v900M280 0v900" strokeWidth="2" />
    </g>
    <path d="M0 400a50 50 0 0 1 0 100Z" fill="url(#brass)" />
    <path d="M0 418a32 32 0 0 1 0 64Z" fill="#1a0d06" />
    <defs>
      <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop offset="0" stopColor="#f3dca2" /><stop offset=".45" stopColor="#b98a3e" /><stop offset="1" stopColor="#e8c886" />
      </linearGradient>
    </defs>
  </svg>
);

export default function Doors({ open, floor }) {
  const n = floors.length - 1;
  return (
    <div className={`doors ${open ? 'open' : ''}`} aria-hidden="true">
      <div className="door left" style={{ '--wood': `url(${asset('wood/walnut_door.webp')})` }}><div><Inlay /></div></div>
      <div className="door right" style={{ '--wood': `url(${asset('wood/walnut_door.webp')})` }}><div><Inlay /></div></div>
      <svg className="dialplate" viewBox="-110 -104 220 124">
        <path d="M-104 12V0A104 104 0 0 1 104 0V12Z" fill="#120a06" stroke="#c99a4b" strokeWidth="2" />
        <path d="M-92 0A92 92 0 0 1 92 0" fill="none" stroke="#7a5526" />
        {floors.map((f, i) => {
          const a = Math.PI - (0.12 + (0.76 * i) / n) * Math.PI;
          return (
            <g key={f.hash}>
              <path d={`M${Math.cos(a) * 92} ${-Math.sin(a) * 92}L${Math.cos(a) * 80} ${-Math.sin(a) * 80}`} stroke="#e8c886" strokeWidth="2.5" />
              <circle cx={Math.cos(a) * 68} cy={-Math.sin(a) * 68} r={i === floor ? 5 : 2.6} fill={i === floor ? '#ffdf94' : '#8a6230'} />
            </g>
          );
        })}
        <g className="needle" style={{ transform: `rotate(${-90 + (0.12 + (0.76 * floor) / n) * 180}deg)` }}>
          <path d="M-3.4 6 0 -58 3.4 6Z" fill="#f3dca2" />
        </g>
        <circle r="9" fill="#c99a4b" /><circle r="4" fill="#1a0d06" />
      </svg>
    </div>
  );
}
