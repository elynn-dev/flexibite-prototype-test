import { icons } from '../assets/icons';
import { iconUrl } from '../assets/icons/stroke';

export type IconName = keyof typeof icons;

interface IconProps {
  name: IconName;
  size: number;
  className?: string;
}

/** A decorative icon drawn in the text colour (currentColor), for components whose states recolour their icons. */
export function TintIcon({ name, size, className }: IconProps) {
  const url = `url("${iconUrl(icons[name], size)}")`;
  return (
    <span
      aria-hidden="true"
      className={className}
      style={{ display: 'block', flex: 'none', width: size, height: size, backgroundColor: 'currentColor', maskImage: url, WebkitMaskImage: url, maskSize: '100% 100%', WebkitMaskSize: '100% 100%' }}
    />
  );
}

/** A decorative icon. Put the accessible name on the button around it. */
export function Icon({ name, size, className }: IconProps) {
  return <img src={iconUrl(icons[name], size)} width={size} height={size} alt="" aria-hidden="true" className={className} />;
}
