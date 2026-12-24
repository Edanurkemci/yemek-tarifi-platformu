export function scaleQuantity(quantity, factor) {
  const text = String(quantity ?? '').trim();
  if (factor === 1) return text;
  const match = text.match(/^(\d+\/\d+|\d+(?:[.,]\d+)?|yarım|yarim)(?![\d/.,-])\s*(.*)$/i);
  if (!match) return text;
  const [, raw, rest] = match;
  let value;
  if (/^yar/i.test(raw)) value = 0.5;
  else if (raw.includes('/')) value = Number(raw.split('/')[0]) / Number(raw.split('/')[1]);
  else value = Number(raw.replace(',', '.'));
  const result = Number((value * factor).toFixed(2)).toString().replace('.', ',');
  return `${result} ${rest}`.trim();
}