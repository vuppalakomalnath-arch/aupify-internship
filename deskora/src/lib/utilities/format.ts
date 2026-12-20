export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}

export function cn(...classes: Array<string | undefined | null | false>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatDimensionsCm(widthCm: number, depthCm: number, heightCm: number): string {
  return `${widthCm} × ${depthCm} × ${heightCm} cm`;
}

export function getUnitPricePaise(basePaise: number, deltaPaise: number): number {
  return Math.max(0, basePaise + deltaPaise);
}

export function stockStatusLabel(status: string): string {
  switch (status) {
    case 'in_stock':
      return 'In stock';
    case 'low_stock':
      return 'Low stock';
    case 'out_of_stock':
      return 'Out of stock';
    case 'preorder':
      return 'Pre-order';
    default:
      return 'Unavailable';
  }
}

export function sanitizePlainText(input: string, maxLen = 500): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function safeInternalPath(path: string | null | undefined, fallback = '/'): string {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return fallback;
  return path;
}
