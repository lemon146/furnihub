export type AddressLabel = "HOME" | "OFFICE";

export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  area: string;
  building: string;
  locality: string;
  address: string;
  label: AddressLabel;
  isDefault: boolean;
}

export interface CreateAddressInput {
  fullName: string;
  phone: string;
  province: string;
  city: string;
  area: string;
  building: string;
  locality: string;
  address: string;
  label: AddressLabel;
  isDefault?: boolean;
}

export type UpdateAddressInput = Partial<CreateAddressInput>;
