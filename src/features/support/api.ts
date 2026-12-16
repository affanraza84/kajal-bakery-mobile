import { apiClient } from '@/services/api';

export interface ContactSupportInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ContactSupportResponse {
  message: string;
  success: boolean;
}

export async function submitContactInquiry(
  input: ContactSupportInput
): Promise<ContactSupportResponse> {
  return apiClient.post<ContactSupportResponse>('/api/contact', input);
}
