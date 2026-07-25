import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import MenuItemCard from "../components/MenuItemCard";

const RestaurantMenu = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/restaurants/${id}`)
      .then((res) => {
        setData(res.data.data);
        const categories = Object.keys(res.data.data.menuByCategory);
        setActiveCategory(categories[0] || null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-ink/50">Loading menu...</div>;
  }

  if (!data) {
    return <div className="min-h-[60vh] flex items-center justify-center text-ink/50">Restaurant not found.</div>;
  }

  const { restaurant, menuByCategory } = data;
  const categories = Object.keys(menuByCategory);

  return (
    <div>
      <div className="h-56 md:h-72 relative">
        <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 max-w-6xl mx-auto px-5 pb-6 text-paper">
          <span className="route-tag border-paper/40 text-paper/80">{restaurant.cuisines.join(" · ")}</span>
          <h1 className="font-display text-3xl md:text-4xl font-semibold mt-2">{restaurant.name}</h1>
          <p className="text-paper/80 text-sm mt-1">
            {restaurant.rating.toFixed(1)}★ · {restaurant.deliveryTimeMinutes} min · {restaurant.address}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 py-6 grid md:grid-cols-[180px_1fr] gap-8">
        <nav className="hidden md:block sticky top-20 self-start">
          <p className="text-xs uppercase tracking-widest text-ink/40 mb-3">Menu</p>
          <ul className="space-y-1">
            {categories.map((c) => (
              <li key={c}>
                <button
                  onClick={() => setActiveCategory(c)}
                  className={`text-sm text-left w-full px-3 py-1.5 rounded-lg transition ${
                    activeCategory === c ? "bg-ink text-paper" : "text-ink/70 hover:bg-ink/5"
                  }`}
                >
                  {c}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          {/* mobile category chips */}
          <div className="flex md:hidden gap-2 overflow-x-auto pb-4 mb-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setActiveCategory(c)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-sm border ${
                  activeCategory === c ? "bg-ink text-paper border-ink" : "border-ink/20 text-ink/70"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {categories
            .filter((c) => c === activeCategory)
            .map((c) => (
              <div key={c}>
                <h2 className="font-display text-xl font-semibold mb-1">{c}</h2>
                <div>
                  {menuByCategory[c].map((item) => (
                    <MenuItemCard
                      key={item._id}
                      item={item}
                      restaurantId={restaurant._id}
                      restaurantName={restaurant.name}
                    />
                  ))}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default RestaurantMenu;
