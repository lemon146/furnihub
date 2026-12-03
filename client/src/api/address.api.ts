import { CreateAddressInput, UpdateAddressInput } from "@/types/address.types";
import api from "./axios";

export const createAddress = async (data: CreateAddressInput) => {
  const res = await api.post("/users/addresses", data);
  return res.data;
};

export const getUserAddresses = async () => {
  const res = await api.get("/users/addresses");
  return res.data;
};

export const updateAddress = async (
  addressId: string,
  data: UpdateAddressInput,
) => {
  const res = await api.patch(`/users/addresses/${addressId}`, data);
  return res.data;
};

export const deleteAddress = async (addressId: string) => {
  const res = await api.delete(`/users/addresses/${addressId}`);
  return res.data;
};

export const setDefaultAddress = async (addressId: string) => {
  const res = await api.patch(`/users/addresses/${addressId}/default`);
  return res.data;
};
