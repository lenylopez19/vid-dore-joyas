const PESOS = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Pesos dominicanos sin decimales: RD$3,400. */
export function formatDop(value: number): string {
  return `RD$${PESOS.format(value)}`;
}
