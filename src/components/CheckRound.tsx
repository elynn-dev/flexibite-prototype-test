import { Icon } from './Icon';

/**
 * Figma "check-round" (16985:56381, state=unchecked 17218:53031): the circle sits in the box with
 * 8.33% around it (13.33px in 16px). The checked art already has that margin built in; the unchecked
 * outline doesn't, so it is drawn at 83.33% of the box.
 *
 * type="read" (17284:25097 / 17284:25100): the grey tick a message waits with, and the dark ringed one once it is
 * read. Both are drawn at 83.33% of the box.
 */
export function CheckRound({ checked = true, size = 16, type = 'succeed' }: { checked?: boolean; size?: number; type?: 'succeed' | 'read' }) {
  return (
    <span style={{ display: 'inline-grid', placeItems: 'center', width: size, height: size, flex: 'none' }}>
      {type === 'read' ? (
        <Icon name={checked ? 'checkRoundReadOn' : 'checkRoundReadOff'} size={size * 0.8333} />
      ) : checked ? (
        <Icon name="checkRound" size={size} />
      ) : (
        <Icon name="checkRoundOff" size={size * 0.8333} />
      )}
    </span>
  );
}
