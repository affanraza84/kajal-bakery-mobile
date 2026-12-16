import type { AddressFormInput } from './types';

export type AddressFieldErrors = Partial<Record<keyof AddressFormInput, string>>;

export function validateAddressForm(input: AddressFormInput): AddressFieldErrors {
  const errors: AddressFieldErrors = {};

  if (!input.recipientName.trim() || input.recipientName.trim().length < 2) {
    errors.recipientName = 'Full name must be at least 2 characters.';
  }
  const phoneDigits = input.phone.replace(/\D/g, '');
  if (phoneDigits.length < 7 || input.phone.trim().length > 20) {
    errors.phone = 'Enter a valid phone number (7-20 characters).';
  }
  if (!input.line1.trim() || input.line1.trim().length < 3) {
    errors.line1 = 'House / building must be at least 3 characters.';
  }
  if (!input.city.trim() || input.city.trim().length < 2) {
    errors.city = 'City must be at least 2 characters.';
  }
  if (!input.state.trim() || input.state.trim().length < 2) {
    errors.state = 'State must be at least 2 characters.';
  }
  if (!input.postalCode.trim() || input.postalCode.trim().length < 4 || input.postalCode.trim().length > 12) {
    errors.postalCode = 'Postal code must be 4-12 characters.';
  }

  return errors;
}
