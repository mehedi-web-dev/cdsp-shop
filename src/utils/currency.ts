const bdtNumberFormatter = new Intl.NumberFormat("en-BD", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Formats a numeric BDT amount using the Bangladeshi Taka symbol (৳) and en-BD grouping.
 * Treats all input numbers directly as BDT without currency conversion.
 */
export function formatCurrency(amount: number | null | undefined): string {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return "৳0";
  }

  const isNegative = amount < 0;
  const formatted = bdtNumberFormatter.format(Math.abs(amount));
  return isNegative ? `-৳${formatted}` : `৳${formatted}`;
}
