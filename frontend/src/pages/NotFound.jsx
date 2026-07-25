import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="max-w-md mx-auto px-5 py-32 text-center">
    <span className="route-tag">404</span>
    <h1 className="font-display text-2xl font-semibold mt-3">This page isn't on the route</h1>
    <p className="text-ink/60 mt-2">Let's get you back to browsing.</p>
    <Link to="/" className="btn-primary inline-block mt-6">
      Back home
    </Link>
  </div>
);

export default NotFound;
