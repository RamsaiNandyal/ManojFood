import { Link } from "react-router-dom";

const cuisineCode = (cuisines) => (cuisines?.[0] || "GEN").slice(0, 3).toUpperCase();

const RestaurantCard = ({ restaurant }) => {
  return (
    <Link
      to={`/restaurants/${restaurant._id}`}
      className="card group hover:border-turmeric/60 transition block"
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <span className="absolute top-3 left-3 route-tag bg-paper/90">
          {cuisineCode(restaurant.cuisines)} · {restaurant.deliveryTimeMinutes}m
        </span>
        {!restaurant.isOpen && (
          <span className="absolute inset-0 bg-ink/60 flex items-center justify-center text-paper text-sm font-medium">
            Currently closed
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-ink leading-tight">{restaurant.name}</h3>
          <span className="font-mono text-xs bg-leaf text-paper rounded px-1.5 py-0.5 shrink-0 mt-1">
            {restaurant.rating.toFixed(1)}★
          </span>
        </div>
        <p className="text-sm text-ink/60 mt-1 line-clamp-1">{restaurant.cuisines.join(" · ")}</p>
        <p className="text-xs text-ink/50 mt-2">Cost for two ₹{restaurant.costForTwo} · Min order ₹{restaurant.minOrderAmount}</p>
      </div>
    </Link>
  );
};

export default RestaurantCard;
