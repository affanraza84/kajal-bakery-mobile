import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/stores/authStore';
import { fetchCustomerProfile, updateCustomerProfile } from './api';
import type { UpdateProfileInput } from './types';

export const profileKeys = {
  all: ['profile'] as const,
};

export function useCustomerProfileQuery() {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);

  return useQuery({
    queryKey: [...profileKeys.all, userId],
    queryFn: ({ signal }) => fetchCustomerProfile(signal),
    enabled: status === 'authenticated' && Boolean(userId),
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateCustomerProfile(input),
    onSuccess: (profile) => {
      queryClient.setQueryData([...profileKeys.all, userId], profile);
    },
  });
}
