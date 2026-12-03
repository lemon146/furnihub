"use client";

import AddressSection from "@/components/checkout/AddressSection";
import MainLayout from "@/components/layout/MainLayout";
import { useCartContext } from "@/context/CartContext";
import { Address } from "@/types/address.types";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import banner from "../assets/images/shop-banner.png";

type PaymentMethod = "cod" | "online";

const formatPKR = (amount: number) =>
  `Rs. ${amount.toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const Checkout = () => {
  const { cartItems, subtotal } = useCartContext();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [customerNote, setCustomerNote] = useState("");
  const [error, setError] = useState("");

  const handlePlaceOrder = () => {
    setError("");

    if (!cartItems.length) {
      setError("Your cart is empty.");
      return;
    }

    if (!selectedAddress) {
      setError("Please select a delivery address.");
      return;
    }

    if (!/^[0-9+\-\s]{10,15}$/.test(selectedAddress.phone)) {
      setError("Please select a valid delivery address.");
      return;
    }

    const checkoutData = {
      items: cartItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      shippingAddress: {
        fullName: selectedAddress.fullName,
        phone: selectedAddress.phone,
        province: selectedAddress.province,
        city: selectedAddress.city,
        area: selectedAddress.area,
        building: selectedAddress.building,
        locality: selectedAddress.locality,
        address: selectedAddress.address,
      },
      paymentMethod,
      customerNote,
    };

    // TODO: Connect this payload to your backend order API.
    // For online payments, your backend should create the order and Safepay
    // checkout session, then return the Safepay redirect URL.
    console.log("Checkout data:", checkoutData);
  };

  if (!cartItems.length) {
    return (
      <MainLayout>
        <div className="relative w-full h-70 md:h-95 overflow-hidden">
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-white text-center">
            <h2 className="text-3xl md:text-4xl font-semibold mb-2">
              Checkout
            </h2>
            <p className="text-gray-200">Your shopping cart is empty.</p>
          </div>
          <img
            src={banner}
            alt="Checkout Banner"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="py-16 text-center">
          <h2 className="text-2xl font-semibold text-gray-800">
            No products in your cart
          </h2>
          <button
            onClick={() => navigate("/shop")}
            className="mt-6 bg-[#B88E2F] text-white px-8 py-3 rounded-md hover:bg-[#9d7625] transition"
          >
            Browse Products
          </button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* Page Banner */}
      <div className="relative w-full h-70 md:h-95 overflow-hidden">
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-white text-center">
          <h2 className="text-3xl md:text-4xl font-semibold mb-2">Checkout</h2>
          <div className="flex items-center gap-2 text-sm md:text-base text-gray-200">
            <span>Home</span>
            <svg
              className="w-4 h-4"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="m9 5 7 7-7 7"
              />
            </svg>
            <span className="text-white font-medium">Checkout</span>
          </div>
        </div>
        <img
          src={banner}
          alt="Checkout Banner"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Checkout Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            {/* Saved Delivery Addresses */}
            <AddressSection
              selectedAddressId={selectedAddress?._id ?? null}
              onSelectAddress={(address) => {
                setSelectedAddress(address);
                setError("");
              }}
            />

            {/* Payment Method */}
            <div className="bg-white border border-gray-100 rounded-xl p-6 md:p-8 shadow-sm">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Payment Method
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Choose how you'd like to pay for your order.
              </p>

              <div className="space-y-3">
                {/* Cash on Delivery */}
                <label
                  className={`flex items-start gap-4 p-5 border rounded-lg cursor-pointer transition ${
                    paymentMethod === "cod"
                      ? "border-[#B88E2F] bg-[#F9F1E7]"
                      : "border-gray-200 hover:border-[#B88E2F]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1 accent-[#B88E2F]"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-gray-800">
                        Cash on Delivery
                      </p>
                      <span className="text-xs font-medium bg-white text-gray-600 px-3 py-1 rounded-full">
                        Pay on arrival
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Pay in cash when your order is delivered to your doorstep.
                    </p>
                  </div>
                </label>

                {/* Pay Online */}
                <label
                  className={`flex items-start gap-4 p-5 border rounded-lg cursor-pointer transition ${
                    paymentMethod === "online"
                      ? "border-[#B88E2F] bg-[#F9F1E7]"
                      : "border-gray-200 hover:border-[#B88E2F]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="online"
                    checked={paymentMethod === "online"}
                    onChange={() => setPaymentMethod("online")}
                    className="mt-1 accent-[#B88E2F]"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-gray-800">Pay Online</p>
                      <span className="text-xs font-medium bg-white text-[#9d7625] px-3 py-1 rounded-full">
                        Secure payment
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Pay securely online using one of the available payment
                      methods.
                    </p>

                    <div className="flex flex-wrap gap-2 mt-4">
                      {["Cards", "JazzCash", "Easypaisa", "Raast"].map(
                        (method) => (
                          <span
                            key={method}
                            className="text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-md px-3 py-2"
                          >
                            {method}
                          </span>
                        ),
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-3">
                      Choose your available payment method during the secure
                      Safepay checkout.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Order Notes */}
            <div className="bg-white border border-gray-100 rounded-xl p-6 md:p-8 shadow-sm">
              <h2 className="text-2xl font-semibold text-gray-800 mb-5">
                Additional Information
              </h2>
              <label className="block text-sm font-medium mb-2">
                Order Notes (Optional)
              </label>
              <textarea
                rows={3}
                name="customerNote"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Any special instructions for delivery?"
                className="w-full border border-gray-300 rounded-md px-4 py-3 outline-none focus:border-[#B88E2F] focus:ring-1 focus:ring-[#B88E2F] transition"
              />
            </div>
          </div>

          {/* Order Summary */}
          <div className="h-fit bg-[#F9F1E7] rounded-xl p-6 md:p-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Your Order
            </h2>

            <div className="space-y-5">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between gap-4">
                  <div>
                    <p className="font-medium text-gray-800">{item.title}</p>
                    <p className="text-sm text-gray-500">
                      Quantity: {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium text-gray-800 whitespace-nowrap">
                    {formatPKR(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-300 my-6" />
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600 mt-4">
              <span>Shipping</span>
              <span>Calculated later</span>
            </div>
            <div className="border-t border-gray-300 my-6" />

            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-800">Total</span>
              <span className="text-xl font-bold text-[#B88E2F]">
                {formatPKR(subtotal)}
              </span>
            </div>

            {error && <p className="text-sm text-red-600 mt-5">{error}</p>}

            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full bg-[#B88E2F] text-white font-medium py-4 rounded-lg mt-7 hover:bg-[#9d7625] transition"
            >
              {paymentMethod === "online"
                ? "Continue to Payment"
                : "Place Order"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="w-full text-gray-600 mt-5 hover:text-[#B88E2F] transition"
            >
              ← Return to Cart
            </button>

            {paymentMethod === "online" && (
              <p className="text-xs text-center text-gray-500 mt-4">
                You'll be redirected to Safepay after order creation.
              </p>
            )}
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default Checkout;
