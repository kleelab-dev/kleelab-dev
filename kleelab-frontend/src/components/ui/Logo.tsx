import { clsx } from 'clsx';

export const UPRIGHT = 'M0 0H28V96H0Z';
export const UPPER_ARC = 'M34 48A48 48 0 0 0 82 0H54A20 20 0 0 1 34 20Z';
export const LOWER_ARC = 'M34 48A48 48 0 0 1 82 96H54A20 20 0 0 0 34 76Z';
/** The logo's arc, filling one 48 by 48 tile. */
export const TILE_ARC = 'M0 48A48 48 0 0 0 48 0H20A20 20 0 0 1 0 20Z';
export const NAME =
  'M107 83V13H121.97V83ZM117.21 46.64 148.71 13H168.64L135.39 46.64ZM150.26 83 117.01 46.64H135.39L170.58 83ZM175.74 83V13H190.32V83ZM223.29 83.97Q215.02 83.97 208.9 80.72Q202.77 77.46 199.42 71.62Q196.07 65.79 196.07 58.21Q196.07 50.53 199.42 44.74Q202.77 38.96 208.8 35.7Q214.83 32.44 222.8 32.44Q230.48 32.44 236.12 35.56Q241.76 38.67 244.87 44.21Q247.98 49.75 247.98 57.24Q247.98 58.79 247.89 60.1Q247.79 61.42 247.59 62.58H204.62V52.96H235.83L233.3 54.71Q233.3 48.68 230.43 45.81Q227.57 42.94 222.61 42.94Q216.87 42.94 213.71 46.83Q210.55 50.72 210.55 58.5Q210.55 66.08 213.71 69.78Q216.87 73.47 223.19 73.47Q226.69 73.47 229.22 72.31Q231.75 71.14 233.01 68.51H246.72Q244.29 75.71 238.41 79.84Q232.52 83.97 223.29 83.97ZM279.64 83.97Q271.37 83.97 265.25 80.72Q259.12 77.46 255.77 71.62Q252.41 65.79 252.41 58.21Q252.41 50.53 255.77 44.74Q259.12 38.96 265.15 35.7Q271.18 32.44 279.15 32.44Q286.83 32.44 292.47 35.56Q298.11 38.67 301.22 44.21Q304.33 49.75 304.33 57.24Q304.33 58.79 304.23 60.1Q304.14 61.42 303.94 62.58H260.97V52.96H292.18L289.65 54.71Q289.65 48.68 286.78 45.81Q283.91 42.94 278.96 42.94Q273.22 42.94 270.06 46.83Q266.9 50.72 266.9 58.5Q266.9 66.08 270.06 69.78Q273.22 73.47 279.54 73.47Q283.04 73.47 285.57 72.31Q288.09 71.14 289.36 68.51H303.07Q300.64 75.71 294.75 79.84Q288.87 83.97 279.64 83.97ZM310.51 83V13H325.48V83ZM317.51 83V71.53H359.12V83ZM397.98 83Q397.4 80.86 397.15 78.43Q396.91 76 396.91 72.79H396.52V49.36Q396.52 46.35 394.53 44.65Q392.54 42.94 388.65 42.94Q384.95 42.94 382.77 44.21Q380.58 45.47 379.9 47.9H365.99Q366.97 41.19 372.9 36.82Q378.83 32.44 389.13 32.44Q399.83 32.44 405.47 37.21Q411.11 41.97 411.11 50.92V72.79Q411.11 75.22 411.45 77.7Q411.79 80.18 412.56 83ZM380.67 83.97Q373.29 83.97 368.91 80.23Q364.54 76.49 364.54 70.26Q364.54 63.36 369.74 59.13Q374.94 54.9 384.27 53.64L398.76 51.6V60.06L386.7 61.9Q382.81 62.49 380.97 64.04Q379.12 65.6 379.12 68.32Q379.12 70.75 380.87 72.01Q382.62 73.28 385.54 73.28Q390.11 73.28 393.31 70.8Q396.52 68.32 396.52 65.01L397.88 72.79Q395.74 78.33 391.37 81.15Q386.99 83.97 380.67 83.97ZM450.09 83.97Q442.99 83.97 438.57 80.67Q434.15 77.36 433.37 71.62L434.15 71.53V83H419.86V13H434.44V44.4L433.56 44.21Q434.63 38.76 439.25 35.6Q443.87 32.44 450.87 32.44Q457.58 32.44 462.49 35.6Q467.4 38.76 470.07 44.5Q472.74 50.24 472.74 58.01Q472.74 65.89 469.92 71.72Q467.11 77.56 462.05 80.76Q456.99 83.97 450.09 83.97ZM446.01 72.31Q451.16 72.31 454.37 68.61Q457.58 64.92 457.58 58.11Q457.58 51.31 454.32 47.71Q451.06 44.11 445.81 44.11Q440.76 44.11 437.5 47.76Q434.24 51.4 434.24 58.21Q434.24 65.01 437.5 68.66Q440.76 72.31 446.01 72.31Z';

type Tone = 'light' | 'blue' | 'navy' | 'one';

/** Upright, upper arc, lower arc, name. Yellow only ever marks the upper arc. */
const TONES: Record<Tone, [string, string, string, string]> = {
  light: ['fill-cobalt', 'fill-cobalt', 'fill-ink', 'fill-ink'],
  blue: ['fill-paper', 'fill-sun', 'fill-paper', 'fill-paper'],
  navy: ['fill-paper', 'fill-sun', 'fill-sky', 'fill-paper'],
  one: ['fill-current', 'fill-current', 'fill-current', 'fill-current'],
};

/** The curved K on its own, for anything narrower than 90px. */
export function LogoMark({ className, tone = 'light' }: { className?: string; tone?: Tone }) {
  const [a, b, c] = TONES[tone];
  return (
    <svg viewBox="0 0 82 96" className={clsx('h-7 w-auto', className)} aria-hidden="true">
      <path className={a} d={UPRIGHT} />
      <path className={b} d={UPPER_ARC} />
      <path className={c} d={LOWER_ARC} />
    </svg>
  );
}

/** The KleeLab logo: a K built from an upright and two quarter arcs, then the name. */
export function Logo({
  className,
  inverted = false,
  tone = inverted ? 'blue' : 'light',
}: {
  className?: string;
  inverted?: boolean;
  tone?: Tone;
}) {
  const [a, b, c, name] = TONES[tone];
  return (
    <>
      <span className="sr-only">KleeLab</span>
      <svg viewBox="0 0 472.74 96" className={clsx('block h-7 w-auto', className)} aria-hidden="true">
        <path className={a} d={UPRIGHT} />
        <path className={b} d={UPPER_ARC} />
        <path className={c} d={LOWER_ARC} />
        <path className={name} d={NAME} />
      </svg>
    </>
  );
}
