import { env } from "@/config/env";

const CURRENCY_SYMBOLS = {
  BDT: "৳",
  USD: "$",
};

/**
 * Formats an integer minor-unit amount (e.g., paisa/cents) into a display string.
 * Display currency defaults to BDT (৳) per Architecture Decision AD-02.
 */
export function formatCurrency(amountInMinorUnits, currencyCode = env.currency) {
  const safeAmount = Number.isFinite(amountInMinorUnits)
    ? amountInMinorUnits
    : 0;
  const majorAmount = safeAmount / 100;
  const symbol = CURRENCY_SYMBOLS[currencyCode] || `${currencyCode} `;

  return `${symbol}${majorAmount.toLocaleString("en-BD", {
    minimumFractionDigits: majorAmount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

