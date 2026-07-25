import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const DELIVERY_FEE = 25;
const PLATFORM_FEE = 5;

const Cart = () => {
  const { items, restaurantName, decrementItem, addItem, itemsTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: "/checkout" } } });
      return;
    }
    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold">Your cart is empty</h1>
        <p className="text-ink/60 mt-2">Browse kitchens and add a few dishes to get started.</p>
        <Link to="/" className="btn-primary inline-block mt-6">
          Explore restaurants
        </Link>
      </div>
    );
  }

  const total = itemsTotal + DELIVERY_FEE + PLATFORM_FEE;

  return (
    <div className="max-w-xl mx-auto px-5 py-10">
      <h1 className="font-display text-2xl font-semibold">Your order</h1>
      <p className="text-ink/60 text-sm mt-1">from {restaurantName}</p>

      <div className="card mt-6 divide-y divide-ink/10">
        {items.map((item) => (
          <div key={item.menuItem} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm font-mono text-ink/60">₹{item.price}</p>
            </div>
            <div className="flex items-center gap-2 bg-ink text-paper rounded-full px-1 py-1">
              <button onClick={() => decrementItem(item.menuItem)} className="w-7 h-7 rounded-full hover:bg-paper/10">
                −
              </button>
              <span className="font-mono text-sm w-4 text-center">{item.quantity}</span>
              <button
                onClick={() => addItem({ _id: item.menuItem, name: item.name, price: item.price })}
                className="w-7 h-7 rounded-full hover:bg-paper/10"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="card ticket-edge mt-4 p-5 space-y-2">
        <div className="flex justify-between text-sm text-ink/70">
          <span>Item total</span>
          <span className="font-mono">₹{itemsTotal}</span>
        </div>
        <div className="flex justify-between text-sm text-ink/70">
          <span>Delivery fee</span>
          <span className="font-mono">₹{DELIVERY_FEE}</span>
        </div>
        <div className="flex justify-between text-sm text-ink/70">
          <span>Platform fee</span>
          <span className="font-mono">₹{PLATFORM_FEE}</span>
        </div>
        <div className="border-t border-dashed border-ink/20 my-2" />
        <div className="flex justify-between font-semibold">
          <span>To pay</span>
          <span className="font-mono">₹{total}</span>
        </div>
      </div>

      <button onClick={handleCheckout} className="btn-primary w-full mt-6">
        Proceed to checkout
      </button>
    </div>
  );
};

export default Cart;
