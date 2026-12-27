/** Box actually covered by an image drawn with `object-fit: contain` inside `box`. */
export function containedRect(box: DOMRect, naturalWidth: number, naturalHeight: number): DOMRect {
  if (!naturalWidth || !naturalHeight) return box;
  const scale = Math.min(box.width / naturalWidth, box.height / naturalHeight);
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  return new DOMRect(box.x + (box.width - width) / 2, box.y + (box.height - height) / 2, width, height);
}
