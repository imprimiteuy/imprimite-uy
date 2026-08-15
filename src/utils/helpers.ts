import type { Product, CustomizationOption, Choice } from '@/types';

export function calculateTotalPrice(
  basePrice: number,
  selectedOptions: Record<string, string>,
  options: CustomizationOption[]
): number {
  let total = basePrice;

  for (const [optionId, choiceValue] of Object.entries(selectedOptions)) {
    const option = options.find((o) => o.id === optionId);
    if (!option) continue;

    // Añadir modificador de precio de la opción
    total += option.priceModifier;

    // Si hay choices, buscar el modificador específico
    if (option.choices) {
      const choice = option.choices.find((c) => c.value === choiceValue);
      if (choice?.priceModifier) {
        total += choice.priceModifier;
      }
    }
  }

  return Math.round(total * 100) / 100;
}

export function formatCurrency(amount: number, locale = 'es-ES', currency = 'EUR'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function generatePreviewUrl(productId: string, options: Record<string, string>): string {
  const params = new URLSearchParams(options);
  return `/api/preview/${productId}?${params.toString()}`;
}

export function debounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

export function downloadAsJSON(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function getRandomId(): string {
  return Math.random().toString(36).substring(2, 9);
}
