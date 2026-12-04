import Box from '@mui/material/Box';

const ASPECT = 1227 / 1501; // width / height of the shield artwork

/** CCFL shield. The transparent version sits on any background. */
export function LogoMark({ height = 96 }: { height?: number }) {
  return (
    <Box
      component="img"
      src="/logo.png"
      alt="CCFL: Couch Coaching Football League"
      width={Math.round(height * ASPECT)}
      height={height}
      sx={{ display: 'block', height, width: 'auto' }}
    />
  );
}

export function LogoLockup({ size = 'lg' }: { size?: 'sm' | 'lg' }) {
  return <LogoMark height={size === 'lg' ? 112 : 56} />;
}
