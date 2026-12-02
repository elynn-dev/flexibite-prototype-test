import { useState } from 'react';
import { WebHome } from './WebHome';
import type { WebPanel } from './panels';
import styles from './WebApp.module.css';

/** Desktop layout from the Figma "Web" page: main area + an optional side panel on the right. */
export function WebApp() {
  const [panel, setPanel] = useState<WebPanel>(null);

  return (
    <div className={styles.app}>
      <WebHome panel={panel} onPanel={setPanel} />
    </div>
  );
}
