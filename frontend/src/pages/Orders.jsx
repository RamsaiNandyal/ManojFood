import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const STATUS_LABEL = {
  created: "Order placed",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders/my")
      .then((res) => setOrders(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-ink/50">Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold">No orders yet</h1>
        <p className="text-ink/60 mt-2">Once you order, it'll show up here.</p>
        <Link to="/" className="btn-primary inline-block mt-6">
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-5 py-10">
      <h1 className="font-display text-2xl font-semibold mb-6">My orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <Link to={`/orders/${order._id}`} key={order._id} className="card p-4 flex items-center gap-4 block hover:border-turmeric/60 transition">
            <img src={order.restaurant?.image} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{order.restaurant?.name}</p>
              <p className="text-sm text-ink/60">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
              <span className="route-tag mt-1">{STATUS_LABEL[order.status]}</span>
            </div>
            <p className="font-mono font-medium">₹{order.totalAmount}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Orders;
