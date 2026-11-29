export type CardPlacement = {
  sheet: boolean;
  top: number;
  left: number;
};

export function placeCard(
  rect: { top: number; bottom: number; left: number; width: number },
  card: { width: number; height: number },
  viewport: { width: number; height: number },
): CardPlacement {
  const margin = 12;
  if (viewport.width < 720) {
    return { sheet: true, top: 0, left: 0 };
  }

  const width = Math.min(card.width, viewport.width - margin * 2);
  const rawLeft = rect.left + rect.width / 2 - width / 2;
  const left = Math.max(margin, Math.min(rawLeft, viewport.width - width - margin));
  const gap = 10;
  const below = rect.bottom + gap;
  const above = rect.top - gap - card.height;
  const limit = viewport.height - margin;
  let top = below;
  if (below + card.height > limit && above >= margin) {
    top = above;
  } else if (below + card.height > limit) {
    top = Math.max(margin, viewport.height - card.height - margin);
  }
  return { sheet: false, top, left };
}
