import { MonthGrid } from './MonthGrid';
import { WebHeader } from './WebHeader';
import type { WebPanel } from './panels';
import styles from './WebHome.module.css';

interface WebHomeProps {
  panel: WebPanel;
  onPanel: (panel: WebPanel) => void;
}

/** Figma "L1 · Home": header and the month calendar. */
export function WebHome({ panel, onPanel }: WebHomeProps) {
  return (
    <main className={styles.main}>
      <WebHeader />
      <MonthGrid
        selectedDay={panel?.kind === 'day' ? panel.day : null}
        openMeal={panel?.kind === 'recipe' ? { day: panel.day, recipeId: panel.recipeId } : null}
        onOpenDay={(day) => onPanel({ kind: 'day', day })}
        onOpenMeal={(day, recipeId) => onPanel({ kind: 'recipe', day, recipeId })}
      />
    </main>
  );
}
