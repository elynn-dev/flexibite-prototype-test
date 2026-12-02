import type { ReactNode } from 'react';
import styles from './SectionHeader.module.css';

interface SectionHeaderProps {
  /** Figma "header" type: section-header-sm (H6, 16px icon) or section-header-lg (H5, 24px icon). */
  size?: 'sm' | 'lg';
  /** Icon before the title. */
  icon?: ReactNode;
  title: ReactNode;
  /** Right side: an icon, a Link ("See more"), etc. */
  trailing?: ReactNode;
  /** Heading level for screen readers; looks the same. */
  as?: 'h1' | 'h2' | 'h3';
  /** Instance text-style override: H5 (web pantry recipes title), Label/Md/Medium ("You have" / "You need")
   *  or Label/Xlg/Medium (web AI agent "Based on your pantry", section-header-lg). */
  titleStyle?: 'h5' | 'label-md-medium' | 'label-xlg-medium';
  className?: string;
}

/** Design-system section header (Figma: Components → Headers → header, type=section-header-sm / -lg). */
export function SectionHeader({ size = 'sm', icon, title, trailing, as: Tag = 'h2', titleStyle, className }: SectionHeaderProps) {
  return (
    <div className={[styles.header, styles[size], titleStyle && styles[titleStyle], className].filter(Boolean).join(' ')}>
      <Tag className={styles.label}>
        {icon}
        {title}
      </Tag>
      {trailing}
    </div>
  );
}
