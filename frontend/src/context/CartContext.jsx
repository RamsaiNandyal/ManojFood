import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext(null);

// Cart is scoped to a single restaurant at a time — ordering from a second
// restaurant clears the current cart, same behavior users expect from
// real delivery apps.
export const CartProvider = ({ children }) => {
  const [restaurantId, setRestaurantId] = useState(() => localStorage.getItem("tiffin_cart_restaurant") || null);
  const [restaurantName, setRestaurantName] = useState(() => localStorage.getItem("tiffin_cart_restaurant_name") || "");
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem("tiffin_cart_items");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("tiffin_cart_items", JSON.stringify(items));
    if (restaurantId) localStorage.setItem("tiffin_cart_restaurant", restaurantId);
    if (restaurantName) localStorage.setItem("tiffin_cart_restaurant_name", restaurantName);
  }, [items, restaurantId, restaurantName]);

  const addItem = (menuItem, restId, restName) => {
    if (restaurantId && restaurantId !== restId) {
      const confirmed = window.confirm(
        "Your cart has items from another restaurant. Clear cart and add this item instead?"
      );
      if (!confirmed) return;
      setItems([]);
    }
    setRestaurantId(restId);
    setRestaurantName(restName);
    setItems((prev) => {
      const existing = prev.find((i) => i.menuItem === menuItem._id);
      if (existing) {
        return prev.map((i) => (i.menuItem === menuItem._id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { menuItem: menuItem._id, name: menuItem.name, price: menuItem.price, quantity: 1 }];
    });
  };

  const decrementItem = (menuItemId) => {
    setItems((prev) => {
      const updated = prev
        .map((i) => (i.menuItem === menuItemId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      return updated;
    });
  };

  const removeItem = (menuItemId) => {
    setItems((prev) => prev.filter((i) => i.menuItem !== menuItemId));
  };

  const clearCart = () => {
    setItems([]);
    setRestaurantId(null);
    setRestaurantName("");
    localStorage.removeItem("tiffin_cart_restaurant");
    localStorage.removeItem("tiffin_cart_restaurant_name");
  };

  const itemsTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        restaurantId,
        restaurantName,
        addItem,
        decrementItem,
        removeItem,
        clearCart,
        itemsTotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
