import { useEffect, useState } from "react";
import api from "../api/axios";
import RestaurantCard from "../components/RestaurantCard";

const CUISINE_FILTERS = ["All", "Biryani", "Andhra", "Chinese", "Cafe", "South Indian"];

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");

  const fetchRestaurants = async (params = {}) => {
    setLoading(true);
    try {
      const res = await api.get("/restaurants", { params });
      setRestaurants(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRestaurants({ search: search || undefined, cuisine: cuisine !== "All" ? cuisine : undefined });
  };

  const handleCuisine = (c) => {
    setCuisine(c);
    fetchRestaurants({ search: search || undefined, cuisine: c !== "All" ? c : undefined });
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-ink text-paper">
        <div className="max-w-6xl mx-auto px-5 py-16 md:py-20">
          <span className="route-tag border-paper/30 text-paper/70">MANOJFOOD · FAST & FRESH</span>
          <h1 className="font-display text-4xl md:text-6xl font-semibold mt-4 max-w-2xl leading-[1.05]">
            ManojFood Delivery — Hot, Fresh & Fast to Your Doorstep.
          </h1>
          <p className="text-paper/70 mt-4 max-w-lg text-lg">
            Order from Ongole's top biryani houses, Andhra kitchens, momo spots, and cafes with live tracking.
          </p>
          <form onSubmit={handleSearch} className="mt-8 flex max-w-md gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurants or cuisines"
              className="flex-1 rounded-full px-5 py-3 bg-paper text-ink focus:outline-none focus:ring-2 focus:ring-turmeric"
            />
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Cuisine filters */}
      <div className="max-w-6xl mx-auto px-5 pt-8 flex gap-2 flex-wrap">
        {CUISINE_FILTERS.map((c) => (
          <button
            key={c}
            onClick={() => handleCuisine(c)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
              cuisine === c
                ? "bg-ink text-paper border-ink"
                : "border-ink/20 text-ink/70 hover:border-ink/50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Restaurant grid */}
      <section className="max-w-6xl mx-auto px-5 py-8">
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card h-72 animate-pulse bg-ink/5" />
            ))}
          </div>
        ) : restaurants.length === 0 ? (
          <div className="text-center py-20 text-ink/50">
            <p className="font-display text-xl">No kitchens match that search.</p>
            <p className="text-sm mt-1">Try a different cuisine or clear your search.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {restaurants.map((r) => (
              <RestaurantCard key={r._id} restaurant={r} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
