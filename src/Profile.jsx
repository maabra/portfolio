// The outline of the real scan, cut where the head is cut on the page. Shows how deep you are.
const BANDS = [
  'M31.4 0L23.7 2L18.9 4L17.2 6L16.3 8L15.8 10L15.8 12L15.9 14L54.5 14L52.8 12L50.8 10L48.7 8L45.6 6L42.8 4L40 2L37 0Z',
  'M15.9 14L14.8 16L13.9 18L12.9 20L11.8 22L10.9 24L61.5 24L60.9 22L59.8 20L58.7 18L56.9 16L54.5 14Z',
  'M10.9 24L10 26L9.5 28L9.4 30L9.4 32L9.4 34L9.4 34.5L8.9 36L8.4 37.5L63.3 37.5L63.2 36L63 34.5L62.9 34L62.7 32L62.6 30L62.3 28L62 26L61.5 24Z',
  'M8.4 37.5L8.2 38L7.4 40L6.8 42L5.9 44L5.2 45L62.8 45L63 44L63.2 42L63.4 40L63.4 38L63.3 37.5Z',
  'M5.2 45L4.7 46L3.5 48L2.6 50L2.7 52L4.6 54L5.4 56L6.3 58L6.4 59.5L59.4 59.5L59.8 58L60.2 56L60.8 54L61.4 52L61.9 50L62.3 48L62.6 46L62.8 45Z',
  'M6.4 59.5L6.4 60L7.1 62L7.9 64L6.9 66L6.8 68L7.1 70L7.6 72L8.7 74L9.7 76L10.9 78L13.3 78.5L62 78.5L61.9 78L61.5 76L60.7 74L57.7 72L57.5 70L57.1 68L57.1 66L57.8 64L58.5 62L59.2 60L59.4 59.5Z',
  'M13.3 78.5L17.3 80L20.7 82L22.1 84L22 86L21.3 88L20.7 90L20.5 91L62.1 91L62.2 90L62.2 88L62.1 86L62.2 84L62 82L62.1 80L62 78.5Z',
  'M20.5 91L20.2 92L19.9 94L19.8 96L20.2 98L22.4 100L60 100L61.4 98L61.9 96L62 94L62.1 92L62.1 91Z',
];

export default function Profile({ now, open, onClick, label }) {
  return (
    <button type="button" className="profile" aria-label={label} aria-expanded={open} onClick={onClick}>
      <svg viewBox="-6 -14 80 118" aria-hidden="true">
        {BANDS.map((d, i) => {
          const last = BANDS.length;
          const off = now === last ? 0 : Math.max(0, now - i) && -10;
          return <path key={i} d={d} className={i === now ? 'here' : i < now && now < last ? 'gone' : ''} style={{ transform: `translateY(${off}px)` }} />;
        })}
      </svg>
      <span aria-hidden="true"><i /><i /></span>
    </button>
  );
}
