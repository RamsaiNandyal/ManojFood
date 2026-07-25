import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import GPSMap from "../components/GPSMap";

const STATUS_STEPS = ["confirmed", "preparing", "out_for_delivery", "delivered"];
const STATUS_LABEL = {
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
};

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let intervalId = null;

    const fetchOrder = () => {
      api
        .get(`/orders/${id}`)
        .then((res) => {
          const fetchedOrder = res.data.data;
          setOrder(fetchedOrder);
          
          // Poll every 5s if order status is active
          if (
            fetchedOrder &&
            fetchedOrder.status !== "delivered" &&
            fetchedOrder.status !== "cancelled"
          ) {
            if (!intervalId) {
              intervalId = setInterval(fetchOrder, 5000);
            }
          } else {
            if (intervalId) {
              clearInterval(intervalId);
              intervalId = null;
            }
          }
        })
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    };

    fetchOrder();

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [id]);

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-ink/50">Loading order...</div>;
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold">Order not found</h1>
        <Link to="/orders" className="btn-primary inline-block mt-6">
          Back to orders
        </Link>
      </div>
    );
  }

  const currentStepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-xl mx-auto px-5 py-10">
      <span className="route-tag">ORDER · {order._id.slice(-6).toUpperCase()}</span>
      <h1 className="font-display text-2xl font-semibold mt-2">{order.restaurant?.name}</h1>
      <p className="text-ink/60 text-sm mt-1">
        Placed on {new Date(order.createdAt).toLocaleString("en-IN")}
      </p>

      {order.status !== "cancelled" && (
        <div className="mt-8">
          <div className="flex justify-between">
            {STATUS_STEPS.map((step, idx) => (
              <div key={step} className="flex-1 text-center relative">
                <div
                  className={`w-3 h-3 rounded-full mx-auto ${
                    idx <= currentStepIndex ? "bg-chili" : "bg-ink/15"
                  }`}
                />
                <p className={`text-[11px] mt-2 ${idx <= currentStepIndex ? "text-ink" : "text-ink/40"}`}>
                  {STATUS_LABEL[step]}
                </p>
                {idx < STATUS_STEPS.length - 1 && (
                  <div
                    className={`absolute top-1.5 left-1/2 w-full h-0.5 ${
                      idx < currentStepIndex ? "bg-chili" : "bg-ink/15"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {order.status !== "cancelled" && (
        <GPSMap order={order} />
      )}

      <div className="card ticket-edge mt-8 p-5">
        <h2 className="font-medium text-sm uppercase tracking-widest text-ink/50 mb-3">Order summary</h2>
        <div className="space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span className="font-mono">₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-dashed border-ink/20 my-3" />
        <div className="flex justify-between text-sm text-ink/70">
          <span>Delivery fee</span>
          <span className="font-mono">₹{order.deliveryFee}</span>
        </div>
        <div className="flex justify-between text-sm text-ink/70">
          <span>Platform fee</span>
          <span className="font-mono">₹{order.platformFee}</span>
        </div>
        <div className="flex justify-between font-semibold mt-2">
          <span>Total</span>
          <span className="font-mono">₹{order.totalAmount}</span>
        </div>
      </div>

      <div className="card p-5 mt-4">
        <h2 className="font-medium text-sm uppercase tracking-widest text-ink/50 mb-2">Delivering to</h2>
        <p className="text-sm text-ink/80">
          {order.deliveryAddress?.line1}, {order.deliveryAddress?.line2 && `${order.deliveryAddress.line2}, `}
          {order.deliveryAddress?.city}, {order.deliveryAddress?.state} - {order.deliveryAddress?.pincode}
        </p>
      </div>

      <div className="card p-5 mt-4 flex items-center justify-between">
        <span className="text-sm text-ink/70">Payment</span>
        <span className={`route-tag ${order.paymentStatus === "paid" ? "border-leaf text-leaf" : ""}`}>
          {order.paymentMethod === "cod" ? "Cash on delivery" : order.paymentStatus === "paid" ? "Paid online" : order.paymentStatus}
        </span>
      </div>
    </div>
  );
};

export default OrderDetail;
