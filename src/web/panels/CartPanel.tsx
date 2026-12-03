import { PanelHeader } from '../../components/PanelHeader';
import { ShoppingActions, ShoppingItems } from '../../components/ShoppingItems';
import { usePlannerDispatch } from '../../state/PlannerContext';
import { SidePanel } from './SidePanel';

/** Figma "Shopping-cart": the shopping list beside the page, opened from the grocery basket. */
export function CartPanel({ onClose, onPantry }: { onClose: () => void; onPantry: () => void }) {
  const dispatch = usePlannerDispatch();
  const share = () =>
    dispatch({ type: 'showToast', toast: { kind: 'hint', text: "Sharing the list isn't built yet", durationMs: 2200 } });
  return (
    <SidePanel
      label="Shopping list"
      padLeft={40}
      padRight={40}
      footerLeft={1}
      footerPadding="0 40px 66px"
      onClose={onClose}
      footer={<ShoppingActions onPantry={onPantry} />}
    >
      <PanelHeader onCollapse={onClose} actions={[{ icon: 'share', label: 'Share', onClick: share }]} />
      <ShoppingItems layout="panel" />
    </SidePanel>
  );
}
