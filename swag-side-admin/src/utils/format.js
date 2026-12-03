const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// Formata valores no padrão brasileiro: 129.9 -> "R$ 129,90"
export function formatPrice(value) {
  return currency.format(Number(value) || 0);
}
