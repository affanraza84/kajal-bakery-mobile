import type { CreateCustomOrderInput } from './types';

export type CustomOrderFieldErrors = Partial<Record<keyof CreateCustomOrderInput, string>>;

export function validateCustomOrderInput(
  input: CreateCustomOrderInput
): CustomOrderFieldErrors {
  const errors: CustomOrderFieldErrors = {};

  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = 'Name must be at least 2 characters.';
  }
  const phoneDigits = input.customerPhone.replace(/\D/g, '');
  if (phoneDigits.length < 7 || input.customerPhone.trim().length > 20) {
    errors.customerPhone = 'Enter a valid phone number (7-20 characters).';
  }
  if (
    input.customerEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim())
  ) {
    errors.customerEmail = 'Enter a valid email address.';
  }
  if (!input.occasion.trim() || input.occasion.trim().length < 2) {
    errors.occasion = 'Occasion is required (e.g. Birthday, Wedding).';
  }
  if (!input.flavor.trim() || input.flavor.trim().length < 2) {
    errors.flavor = 'Flavor is required (e.g. Chocolate Truffle).';
  }
  if (!input.deliveryDate.trim() || input.deliveryDate.trim().length < 4) {
    errors.deliveryDate = 'Required delivery date is required (e.g. 2026-12-25).';
  }

  for (const url of input.referenceImageUrls) {
    try {
      new URL(url);
    } catch {
      errors.referenceImageUrls = 'Reference image must be a valid http(s) URL.';
      break;
    }
  }

  return errors;
}
