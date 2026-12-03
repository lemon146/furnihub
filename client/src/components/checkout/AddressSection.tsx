import {
  createAddress,
  deleteAddress,
  getUserAddresses,
  setDefaultAddress,
  updateAddress,
} from "@/api/address.api";
import FullScreenLoader from "@/components/common/FullScreenLoader";
import {
  Address,
  AddressLabel,
  CreateAddressInput,
} from "@/types/address.types";
import { useEffect, useState } from "react";
interface AddressSectionProps {
  selectedAddressId: string | null;
  onSelectAddress: (address: Address | null) => void;
}

const emptyAddress: CreateAddressInput = {
  fullName: "",
  phone: "",
  province: "",
  city: "",
  area: "",
  building: "",
  locality: "",
  address: "",
  label: "HOME",
  isDefault: false,
};

const AddressSection = ({
  selectedAddressId,
  onSelectAddress,
}: AddressSectionProps) => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<CreateAddressInput>(emptyAddress);
  const [showForm, setShowForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [processing, setProcessing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Please wait...");

  const loadAddresses = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
        setLoadingMessage("Loading your saved addresses...");
      }

      const res = await getUserAddresses();
      const payload = res?.data ?? res;

      const addressList: Address[] = Array.isArray(payload)
        ? payload
        : (payload?.addresses ?? payload?.data?.addresses ?? []);

      setAddresses(addressList);

      const selected = addressList.find(
        (address) => address._id === selectedAddressId,
      );

      if (selected) {
        onSelectAddress(selected);
      } else if (addressList.length > 0) {
        const defaultAddress =
          addressList.find((address) => address.isDefault) ?? addressList[0];

        onSelectAddress(defaultAddress ?? null);
      } else {
        onSelectAddress(null);
      }
    } catch (err) {
      setError("Unable to load your saved addresses.");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    void loadAddresses();
    // Load saved addresses once when this section mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "label" ? (value as AddressLabel) : value,
    }));

    setError("");
  };

  const handleAddAddress = () => {
    setForm(emptyAddress);
    setEditingAddressId(null);
    setShowForm(true);
    setError("");
  };

  const handleEditAddress = (address: Address) => {
    setForm({
      fullName: address.fullName,
      phone: address.phone,
      province: address.province,
      city: address.city,
      area: address.area,
      building: address.building,
      locality: address.locality,
      address: address.address,
      label: address.label,
      isDefault: address.isDefault,
    });

    setEditingAddressId(address._id);
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!/^[0-9+\-\s]{10,15}$/.test(form.phone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    try {
      setSaving(true);
      setLoadingMessage(
        editingAddressId ? "Updating address..." : "Saving address...",
      );
      setError("");

      let savedAddressId: string | null = editingAddressId;

      if (editingAddressId) {
        await updateAddress(editingAddressId, form);
      } else {
        const res = await createAddress(form);
        const payload = res?.data?.address ?? res?.data ?? res?.address ?? res;

        savedAddressId = payload?._id ?? null;
      }

      const res = await getUserAddresses();
      const payload = res?.data ?? res;

      const addressList: Address[] = Array.isArray(payload)
        ? payload
        : (payload?.addresses ?? payload?.data?.addresses ?? []);

      setAddresses(addressList);

      const savedAddress = addressList.find(
        (address) => address._id === savedAddressId,
      );

      if (savedAddress) {
        onSelectAddress(savedAddress);
      } else if (addressList.length > 0) {
        onSelectAddress(
          addressList.find((address) => address.isDefault) ??
            addressList[0] ??
            null,
        );
      }

      setShowForm(false);
      setEditingAddressId(null);
      setForm(emptyAddress);
    } catch (err) {
      setError("Unable to save your address. Please try again.");
    } finally {
      setSaving(false);
    }
  };
  const handleDeleteAddress = async (addressId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?",
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setLoadingMessage("Deleting address...");

      await deleteAddress(addressId);
      await loadAddresses(false);
    } catch (err) {
      setError("Unable to delete this address.");
    } finally {
      setProcessing(false);
    }
  };
  const handleSetDefault = async (addressId: string) => {
    try {
      setProcessing(true);
      setLoadingMessage("Updating default address...");
      setError("");
      await setDefaultAddress(addressId);

      const res = await getUserAddresses();
      const payload = res?.data ?? res;

      const addressList: Address[] = Array.isArray(payload)
        ? payload
        : (payload?.addresses ?? payload?.data?.addresses ?? []);

      setAddresses(addressList);

      const defaultAddress = addressList.find(
        (address) => address._id === addressId,
      );

      if (defaultAddress) {
        onSelectAddress(defaultAddress);
      }
    } catch (err) {
      setError("Unable to set this address as default.");
    } finally {
      setProcessing(false);
    }
  };

  const inputClass =
    "w-full border border-gray-300 rounded-md px-4 py-3 outline-none focus:border-[#B88E2F] focus:ring-1 focus:ring-[#B88E2F] transition";

  return (
    <>
      <div className="bg-white border border-gray-100 rounded-xl p-6 md:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800">
              Delivery Address
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Select where you want your order delivered.
            </p>
          </div>

          {!showForm && (
            <button
              type="button"
              onClick={handleAddAddress}
              className="bg-[#B88E2F] text-white px-5 py-3 rounded-md hover:bg-[#9d7625] transition"
            >
              + Add Address
            </button>
          )}
        </div>

        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

        {!showForm && addresses.length === 0 && (
          <div className="border border-dashed border-gray-300 rounded-lg p-8 text-center">
            <p className="text-gray-600 mb-4">
              You haven't saved any delivery address yet.
            </p>
            <button
              type="button"
              onClick={handleAddAddress}
              className="bg-[#B88E2F] text-white px-6 py-3 rounded-md hover:bg-[#9d7625] transition"
            >
              Add Your First Address
            </button>
          </div>
        )}

        {!showForm && addresses.length > 0 && (
          <div className="space-y-4">
            {addresses.map((address) => (
              <div
                key={address._id}
                onClick={() => onSelectAddress(address)}
                className={`border rounded-lg p-5 cursor-pointer transition ${
                  selectedAddressId === address._id
                    ? "border-[#B88E2F] bg-[#F9F1E7]"
                    : "border-gray-200 hover:border-[#B88E2F]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="selectedAddress"
                    checked={selectedAddressId === address._id}
                    onChange={() => onSelectAddress(address)}
                    className="mt-1 accent-[#B88E2F]"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-800">
                        {address.fullName}
                      </span>

                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {address.label}
                      </span>

                      {address.isDefault && (
                        <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded">
                          Default
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-gray-600">{address.phone}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {address.building}, {address.address}, {address.locality},{" "}
                      {address.area}, {address.city}, {address.province}
                    </p>

                    <div className="flex flex-wrap gap-4 mt-4 text-sm">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditAddress(address);
                        }}
                        className="text-[#B88E2F] hover:underline"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteAddress(address._id);
                        }}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>

                      {!address.isDefault && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetDefault(address._id);
                          }}
                          className="text-gray-600 hover:underline"
                        >
                          Set as default
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">
                {editingAddressId ? "Edit Address" : "Add New Address"}
              </h3>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingAddressId(null);
                  setForm(emptyAddress);
                  setError("");
                }}
                className="text-sm text-gray-500 hover:text-red-600"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Full Name *
                </label>
                <input
                  required
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="03XXXXXXXXX"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Province *
                </label>
                <select
                  required
                  name="province"
                  value={form.province}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select Province</option>
                  <option value="Sindh">Sindh</option>
                  <option value="Punjab">Punjab</option>
                  <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
                  <option value="Balochistan">Balochistan</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Gilgit-Baltistan">Gilgit-Baltistan</option>
                  <option value="Azad Kashmir">Azad Kashmir</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">City *</label>
                <input
                  required
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Karachi"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Area *</label>
                <input
                  required
                  name="area"
                  value={form.area}
                  onChange={handleChange}
                  placeholder="e.g. Gulshan-e-Iqbal"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Building / House *
                </label>
                <input
                  required
                  name="building"
                  value={form.building}
                  onChange={handleChange}
                  placeholder="House number, apartment..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Locality *
                </label>
                <input
                  required
                  name="locality"
                  value={form.locality}
                  onChange={handleChange}
                  placeholder="Street, block, nearby landmark..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Address Details *
                </label>
                <input
                  required
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Additional address details"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Address Type *
                </label>
                <select
                  name="label"
                  value={form.label}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="HOME">Home</option>
                  <option value="OFFICE">Office</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    isDefault: e.target.checked,
                  }))
                }
                className="accent-[#B88E2F]"
              />
              Set as my default address
            </label>

            <button
              type="submit"
              disabled={saving}
              className="bg-[#B88E2F] text-white px-7 py-3 rounded-md hover:bg-[#9d7625] transition disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingAddressId
                  ? "Update Address"
                  : "Save Address"}
            </button>
          </form>
        )}
      </div>

      {(loading || saving || processing) && (
        <FullScreenLoader message={loadingMessage} />
      )}
    </>
  );
};

export default AddressSection;
