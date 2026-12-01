import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose, { Document, Schema, model } from "mongoose";

export interface IUser extends Document {
  fullName: string;
  email: string;
  password: string;
  role: "USER" | "ADMIN";
  addresses: IAddress[];
  refreshTokens: string;
  isPasswordCorrect(password: string): Promise<boolean>;
  generateAccessToken(): string;
  generateRefreshToken(): string;
}
export interface IAddress {
  _id?: mongoose.Types.ObjectId;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  area: string;
  building: string;
  locality: string;
  address: string;
  label: "HOME" | "OFFICE";
  isDefault: boolean;
}
const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },
    password: { type: String, required: true },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
    refreshTokens: { type: String, default: "" },
    addresses: [
      {
        id: mongoose.Types.ObjectId,
        fullName: {
          type: String,
          required: true,
        },
        phone: {
          type: String,
          required: true,
        },
        province: {
          type: String,
          required: true,
        },
        city: {
          type: String,
          required: true,
        },
        area: {
          type: String,
          required: true,
        },
        building: {
          type: String,
          required: true,
        },
        locality: {
          type: String,
          required: true,
        },
        address: {
          type: String,
          required: true,
        },
        label: {
          type: String,
          enum: ["HOME", "OFFICE"],
          required: true,
        },
        isDefault: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  { timestamps: true },
);

userSchema.pre<IUser>("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (
  password: string,
): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
    },
    process.env.ACCESS_TOKEN_SECRET || "hjj",
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN,
    },
  );
};

userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    {
      _id: this._id,
    },
    process.env.REFRESH_TOKEN_SECRET || "jdkj",
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
    },
  );
};

export const User = model<IUser>("User", userSchema);
