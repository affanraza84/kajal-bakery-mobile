import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/stores/authStore';
import { createAddress, deleteAddress, fetchAddresses, updateAddress } from './api';
import type { AddressFormInput } from './types';

export const addressKeys = {
  all: ['addresses'] as const,
};

export function useAddressesQuery() {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);

  return useQuery({
    queryKey: [...addressKeys.all, userId],
    queryFn: ({ signal }) => fetchAddresses(signal),
    enabled: status === 'authenticated' && Boolean(userId),
  });
}

export function useCreateAddressMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  return useMutation({
    mutationFn: (input: AddressFormInput) => createAddress(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...addressKeys.all, userId] });
    },
  });
}

export function useUpdateAddressMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<AddressFormInput> }) =>
      updateAddress(id, updates),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...addressKeys.all, userId] });
    },
  });
}

export function useDeleteAddressMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  return useMutation({
    mutationFn: (id: string) => deleteAddress(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...addressKeys.all, userId] });
    },
  });
}
