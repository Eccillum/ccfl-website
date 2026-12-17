import { largeAvatar } from '../data/franchises';
import { color } from '../theme/tokens';

/** A round team logo inside an SVG chart, framed the same way TeamAvatar frames it. */
export default function SvgAvatar({ id, url, cx, cy, r, ring = color.cream }: { id: string; url?: string; cx: number; cy: number; r: number; ring?: string }) {
  // The drawn team art is a square whose face is off-centre, so it is zoomed and shifted to fill the circle.
  const art = !!url && largeAvatar(url) === url && !/sleepercdn|sleeper\.com/.test(url);
  const size = 2 * r * (art ? 1.18 : 1);
  const centre = art ? 0.46875 : 0.5;
  return (
    <>
      <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <circle cx={cx} cy={cy} r={r} fill={color.cream} />
      {url && (
        <g clipPath={`url(#${id})`}>
          <image href={url} x={cx - size * centre} y={cy - size * centre} width={size} height={size} preserveAspectRatio="xMidYMid slice" />
        </g>
      )}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={ring} strokeWidth={1.5} />
    </>
  );
}
