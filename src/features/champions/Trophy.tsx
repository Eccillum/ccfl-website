/** The CCFL championship trophy: the golden throne with a football on the back. */
export default function Trophy({ height = 280 }: { height?: number }) {
  return <img src="/trophy.png" alt="CCFL championship trophy" height={height} style={{ display: 'block', height, width: 'auto', maxWidth: '100%', objectFit: 'contain' }} />;
}
