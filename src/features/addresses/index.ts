export { createAddress, deleteAddress, fetchAddresses, updateAddress } from './api';
export { AddressFormModal, type AddressFormModalProps } from './components/AddressFormModal';
export {
  addressKeys,
  useAddressesQuery,
  useCreateAddressMutation,
  useDeleteAddressMutation,
  useUpdateAddressMutation,
} from './hooks';
export type { Address, AddressFormInput } from './types';
export { validateAddressForm, type AddressFieldErrors } from './validation';
