import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const DELIVERY_FEE = 25;
const PLATFORM_FEE = 5;

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const Checkout = () => {
  const { items, restaurantId, restaurantName, itemsTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState({ line1: "", line2: "", city: "Ongole", state: "Andhra Pradesh", pincode: "" });
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [placing, setPlacing] = useState(false);

  const total = itemsTotal + DELIVERY_FEE + PLATFORM_FEE;

  const handleAddressChange = (field) => (e) => setAddress((prev) => ({ ...prev, [field]: e.target.value }));

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!address.line1 || !address.city || !address.pincode) {
      toast.error("Please fill in your delivery address");
      return;
    }

    setPlacing(true);
    try {
      const res = await api.post("/orders", {
        restaurantId,
        items,
        deliveryAddress: address,
        paymentMethod,
      });
      const { order, razorpay } = res.data.data;

      if (paymentMethod === "cod") {
        clearCart();
        toast.success("Order placed!");
        navigate(`/orders/${order._id}`);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Could not load payment gateway. Check your connection.");
        setPlacing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpay.keyId,
        amount: razorpay.amount,
        currency: razorpay.currency,
        name: "ManojFood Delivery",
        description: `Order from ${restaurantName}`,
        order_id: razorpay.orderId,
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.phone || "",
        },
        theme: { color: "#C1442D" },
        handler: async (response) => {
          try {
            await api.post(`/orders/${order._id}/verify-payment`, response);
            clearCart();
            toast.success("Payment successful!");
            navigate(`/orders/${order._id}`);
          } catch (err) {
            toast.error("Payment verification failed. Contact support if money was deducted.");
          }
        },
        modal: {
          ondismiss: () => {
            toast("Payment cancelled. Your order is saved as unpaid.", { icon: "⚠️" });
            setPlacing(false);
          },
        },
      });

      rzp.on("payment.failed", () => {
        toast.error("Payment failed. Please try again.");
        setPlacing(false);
      });

      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not place order");
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <div className="max-w-xl mx-auto px-5 py-10">
      <h1 className="font-display text-2xl font-semibold">Checkout</h1>
      <p className="text-ink/60 text-sm mt-1">from {restaurantName}</p>

      <form onSubmit={placeOrder} className="mt-6 space-y-5">
        <div className="card p-5 space-y-3">
          <h2 className="font-medium text-sm uppercase tracking-widest text-ink/50">Delivery address</h2>
          <input className="input" placeholder="Flat, house no., building" value={address.line1} onChange={handleAddressChange("line1")} required />
          <input className="input" placeholder="Area, street (optional)" value={address.line2} onChange={handleAddressChange("line2")} />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" placeholder="City" value={address.city} onChange={handleAddressChange("city")} required />
            <input className="input" placeholder="State" value={address.state} onChange={handleAddressChange("state")} required />
          </div>
          <input className="input" placeholder="Pincode" value={address.pincode} onChange={handleAddressChange("pincode")} required />
        </div>

        <div className="card p-5 space-y-3">
          <h2 className="font-medium text-sm uppercase tracking-widest text-ink/50">Payment method</h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="pm" checked={paymentMethod === "razorpay"} onChange={() => setPaymentMethod("razorpay")} className="accent-chili" />
            <span>Pay online — cards, UPI, netbanking (Razorpay)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="pm" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} className="accent-chili" />
            <span>Cash on delivery</span>
          </label>
        </div>

        <div className="card ticket-edge p-5">
          <div className="flex justify-between font-semibold">
            <span>Total to pay</span>
            <span className="font-mono">₹{total}</span>
          </div>
        </div>

        <button type="submit" disabled={placing} className="btn-primary w-full">
          {placing ? "Processing..." : paymentMethod === "cod" ? "Place order" : `Pay ₹${total}`}
        </button>
      </form>
    </div>
  );
};

export default Checkout;
