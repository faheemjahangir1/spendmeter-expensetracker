/**
 * Safe date utilities to prevent 'Invalid time value' errors
 */

export function safeDate(dateInput, fallbackDate = null) {
  if (!dateInput) return fallbackDate || new Date(NaN); // Invalid Date

  // Handle Date objects
  if (dateInput instanceof Date) {
    return isValidDate(dateInput) ? dateInput : new Date(NaN);
  }

  // Handle strings
  if (typeof dateInput === 'string') {
    const trimmed = dateInput.trim();
    if (!trimmed) return new Date(NaN);

    // Try standard parsing
    const parsed = new Date(trimmed);
    if (isValidDate(parsed)) return parsed;

    // Fallback to today if looks like partial date (e.g. '2024-01')
    if (/^\\d{4}-\\d{2}$/.test(trimmed)) {
      return new Date(trimmed + '-01');
    }
  }

  // Handle numbers (timestamps)
  if (typeof dateInput === 'number') {
    const parsed = new Date(dateInput);
    return isValidDate(parsed) ? parsed : new Date(NaN);
  }

  return new Date(NaN);
}

function isValidDate(date) {
  return date instanceof Date && !isNaN(date.getTime());
}

import { format } from "date-fns";

export function formatSafe(dateInput, formatStr, fallback = 'Invalid date') {
  const date = safeDate(dateInput);
  return isValidDate(date) ? format(date, formatStr) : fallback;
}

export function safeDateTime(dateInput) {
  return safeDate(dateInput).toISOString().slice(0, 16);
}

// For sorting - return timestamp or fallback to 0
export function safeDateTimestamp(dateInput) {
  const date = safeDate(dateInput);
  return isValidDate(date) ? date.getTime() : 0;
}
