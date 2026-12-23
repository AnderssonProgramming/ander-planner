import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 18, ...rest }: IconProps, d: React.ReactNode) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {d}
    </svg>
  );
}

export const IconSun = (p: IconProps) => base(p, <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>);
export const IconMoon = (p: IconProps) => base(p, <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />);
export const IconToday = (p: IconProps) => base(p, <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" /></>);
export const IconWeek = (p: IconProps) => base(p, <><rect x="3" y="5" width="18" height="15" rx="3" /><path d="M8 3v4M16 3v4M3 10h18M8 14v3M12 14v3M16 14v3" /></>);
export const IconMonth = (p: IconProps) => base(p, <><path d="M4 20V11M9 20V6M14 20v-7M19 20V9" /><path d="M2 20h20" /></>);
export const IconInsights = (p: IconProps) => base(p, <><path d="M3 17l5-5 4 4 8-8" /><path d="M15 8h5v5" /></>);
export const IconPlus = (p: IconProps) => base(p, <path d="M12 5v14M5 12h14" />);
export const IconCheck = (p: IconProps) => base(p, <path d="M5 12.5l4.2 4.2L19 7" />);
export const IconX = (p: IconProps) => base(p, <path d="M6 6l12 12M18 6L6 18" />);
export const IconTrash = (p: IconProps) => base(p, <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></>);
export const IconArrowRight = (p: IconProps) => base(p, <path d="M5 12h14M13 6l6 6-6 6" />);
export const IconChevronLeft = (p: IconProps) => base(p, <path d="M15 18l-6-6 6-6" />);
export const IconChevronRight = (p: IconProps) => base(p, <path d="M9 18l6-6-6-6" />);
export const IconFlame = (p: IconProps) => base(p, <path d="M12 22c4 0 7-2.7 7-6.8 0-3.2-2-5.6-3.6-7.4-.4 1.7-1.3 2.9-2.6 3.4.3-3.3-1-6.3-3.8-8.2.2 3.4-1.6 5.6-3.2 7.4C4.9 12.4 5 14 5 15.2 5 19.3 8 22 12 22z" />);
export const IconSparkle = (p: IconProps) => base(p, <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />);
export const IconGrip = (p: IconProps) => base(p, <><circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" /></>);
export const IconCommand = (p: IconProps) => base(p, <path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z" />);
