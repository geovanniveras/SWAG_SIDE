// Nomes amigáveis para as cores (aparecem no carrinho, no pedido e no WhatsApp)
const COLOR_NAMES = {
  '#000000': 'Preto',
  '#0d0d0d': 'Preto',
  '#111111': 'Preto',
  '#1f2937': 'Grafite',
  '#6b6b6b': 'Cinza',
  '#6f7568': 'Verde-oliva',
  '#8d8a82': 'Cinza-pedra',
  '#c8c3b9': 'Areia',
  '#d8d5ce': 'Gelo',
  '#ffffff': 'Branco'
};

// Para cores cadastradas pelo admin que não estão na lista acima,
// dá um nome aproximado a partir do tom (matiz), saturação e luminosidade.
function approximateName(hex) {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  if (!/^[0-9a-f]{6}$/i.test(full)) return hex;

  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 2;
  const sat = max === min ? 0 : (max - min) / (1 - Math.abs(2 * light - 1));

  if (light > 0.92) return 'Branco';
  if (light < 0.12) return 'Preto';
  if (sat < 0.15) return 'Cinza';

  let hue;
  if (max === r) hue = ((g - b) / (max - min)) % 6;
  else if (max === g) hue = (b - r) / (max - min) + 2;
  else hue = (r - g) / (max - min) + 4;
  hue = (hue * 60 + 360) % 360;

  if (hue < 15 || hue >= 345) return 'Vermelho';
  if (hue < 45) return 'Laranja';
  if (hue < 70) return 'Amarelo';
  if (hue < 165) return 'Verde';
  if (hue < 255) return 'Azul';
  if (hue < 290) return 'Roxo';
  return 'Rosa';
}

export function colorName(hex) {
  if (!hex) return '';
  const key = String(hex).trim().toLowerCase();
  return COLOR_NAMES[key] || approximateName(key);
}
