import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-ink/10">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-2xl font-bold text-ink tracking-tight"><span className="text-chili">Manoj</span>Food</span>
          <span className="route-tag">OGL · 01</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-ink/80">
          <Link to="/" className="hover:text-ink transition">Restaurants</Link>
          {user && (
            <Link to="/orders" className="hover:text-ink transition">My Orders</Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/cart" className="relative btn-ghost !px-4 !py-2 text-sm">
            Cart
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-chili text-paper text-[11px] font-mono rounded-full w-5 h-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-sm text-ink/70">Hi, {user.name.split(" ")[0]}</span>
              <button
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="btn-ghost !px-4 !py-2 text-sm"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary !px-4 !py-2 text-sm">
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
