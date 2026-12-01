import { Request, Response } from "express";
import mongoose from "mongoose";
import { asyncHandler } from "../middlewares/asyncHandler";
import { User } from "../models/user.models";
import { ApiError } from "../utils/apiError";

// Get all saved addresses
const getUserAddresses = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user._id).select("addresses");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json({
    success: true,
    message: "Addresses fetched successfully",
    addresses: user.addresses,
  });
});

// Add a new address
const addUserAddress = asyncHandler(async (req: Request, res: Response) => {
  console.log("Request body: in hei", req.body);
  const {
    fullName,
    phone,
    province,
    city,
    area,
    building,
    locality,
    address,
    label,
    isDefault,
  } = req.body;

  // Validate required fields
  const requiredFields = [
    fullName,
    phone,
    province,
    city,
    area,
    building,
    locality,
    address,
    label,
  ];

  if (
    requiredFields.some((field) => typeof field !== "string" || !field.trim())
  ) {
    throw new ApiError(400, "All address fields are required");
  }

  if (!["HOME", "OFFICE"].includes(label)) {
    throw new ApiError(400, "Invalid address label");
  }

  if (isDefault !== undefined && typeof isDefault !== "boolean") {
    throw new ApiError(400, "isDefault must be a boolean");
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // First address is automatically default.
  // A newly selected default replaces the previous default.
  const shouldBeDefault = user.addresses.length === 0 || isDefault === true;

  if (shouldBeDefault) {
    user.addresses.forEach((item) => {
      item.isDefault = false;
    });
  }

  user.addresses.push({
    fullName: fullName.trim(),
    phone: phone.trim(),
    province: province.trim(),
    city: city.trim(),
    area: area.trim(),
    building: building.trim(),
    locality: locality.trim(),
    address: address.trim(),
    label,
    isDefault: shouldBeDefault,
  });

  await user.save();

  return res.status(201).json({
    success: true,
    message: "Address added successfully",
    addresses: user.addresses,
  });
});

// Update an existing address
const updateUserAddress = asyncHandler(async (req: Request, res: Response) => {
  const { addressId } = req.params;

  if (!mongoose.isValidObjectId(addressId)) {
    throw new ApiError(400, "Invalid address ID");
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const address = user.addresses.find(
    (item) => item._id?.toString() === addressId,
  );

  if (!address) {
    throw new ApiError(404, "Address not found");
  }

  const {
    fullName,
    phone,
    province,
    city,
    area,
    building,
    locality,
    address: addressText,
    label,
  } = req.body;

  const updates = {
    fullName,
    phone,
    province,
    city,
    area,
    building,
    locality,
    address: addressText,
    label,
  };

  // Only update allowed fields
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) {
      if (typeof value !== "string" || !value.trim()) {
        throw new ApiError(400, `Invalid value for ${key}`);
      }

      if (key === "label" && !["HOME", "OFFICE"].includes(value)) {
        throw new ApiError(400, "Invalid address label");
      }

      Object.assign(address, {
        [key]: value.trim(),
      });
    }
  }

  await user.save();

  return res.status(200).json({
    success: true,
    message: "Address updated successfully",
    addresses: user.addresses,
  });
});

// Delete an existing address
const deleteUserAddress = asyncHandler(async (req: Request, res: Response) => {
  const { addressId } = req.params;

  if (!mongoose.isValidObjectId(addressId)) {
    throw new ApiError(400, "Invalid address ID");
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const addressIndex = user.addresses.findIndex(
    (item) => item._id?.toString() === addressId,
  );

  if (addressIndex === -1) {
    throw new ApiError(404, "Address not found");
  }

  const wasDefault = user.addresses[addressIndex].isDefault;

  // Remove selected address
  user.addresses.splice(addressIndex, 1);

  // If default address was deleted, select another one
  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();

  return res.status(200).json({
    success: true,
    message: "Address deleted successfully",
    addresses: user.addresses,
  });
});

// Set an address as default
const setDefaultUserAddress = asyncHandler(
  async (req: Request, res: Response) => {
    const { addressId } = req.params;

    if (!mongoose.isValidObjectId(addressId)) {
      throw new ApiError(400, "Invalid address ID");
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const address = user.addresses.find(
      (item) => item._id?.toString() === addressId,
    );

    if (!address) {
      throw new ApiError(404, "Address not found");
    }

    // Make only the selected address default
    user.addresses.forEach((item) => {
      item.isDefault = item._id?.toString() === addressId;
    });

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Default address updated successfully",
      addresses: user.addresses,
    });
  },
);

export {
  addUserAddress,
  deleteUserAddress,
  getUserAddresses,
  setDefaultUserAddress,
  updateUserAddress,
};
