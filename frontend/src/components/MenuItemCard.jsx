import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

const VegMark = ({ isVeg }) => (
  <span
    className={`inline-block w-3.5 h-3.5 border-2 rounded-[3px] shrink-0 ${
      isVeg ? "border-leaf" : "border-chili"
    }`}
  >
    <span className={`block w-1.5 h-1.5 m-auto rounded-full ${isVeg ? "bg-leaf" : "bg-chili"}`} />
  </span>
);

const MenuItemCard = ({ item, restaurantId, restaurantName }) => {
  const { items, addItem, decrementItem } = useCart();
  const cartItem = items.find((i) => i.menuItem === item._id);

  const handleAdd = () => {
    addItem(item, restaurantId, restaurantName);
    if (!cartItem) toast.success(`Added ${item.name}`);
  };

  return (
    <div className="flex gap-4 py-4 border-b border-ink/10 last:border-0">
      <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 relative">
        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <VegMark isVeg={item.isVeg} />
          <h4 className="font-medium text-ink truncate">{item.name}</h4>
        </div>
        <p className="text-sm font-mono text-ink/70 mt-1">₹{item.price}</p>
        <p className="text-xs text-ink/50 mt-1 line-clamp-2">{item.description}</p>
      </div>
      <div className="shrink-0 self-center">
        {cartItem ? (
          <div className="flex items-center gap-2 bg-ink text-paper rounded-full px-1 py-1">
            <button
              onClick={() => decrementItem(item._id)}
              className="w-7 h-7 rounded-full hover:bg-paper/10 transition"
              aria-label="Remove one"
            >
              −
            </button>
            <span className="font-mono text-sm w-4 text-center">{cartItem.quantity}</span>
            <button
              onClick={handleAdd}
              className="w-7 h-7 rounded-full hover:bg-paper/10 transition"
              aria-label="Add one more"
            >
              +
            </button>
          </div>
        ) : (
          <button onClick={handleAdd} className="btn-ghost !px-4 !py-1.5 text-sm hover:!border-turmeric">
            Add
          </button>
        )}
      </div>
    </div>
  );
};

export default MenuItemCard;
