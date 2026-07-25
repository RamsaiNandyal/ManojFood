import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-ink text-paper border-t border-white/10 py-12 mt-12 relative overflow-hidden">
      {/* Background decoration SVG */}
      <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none translate-x-12 translate-y-12">
        <svg width="300" height="300" viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        </svg>
      </div>

      <div className="max-w-6xl mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand Section */}
          <div className="flex flex-col gap-4">
            <Link to="/" className="flex items-center gap-2">
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                <span className="text-turmeric">Manoj</span>Food
              </span>
              <span className="inline-flex items-center justify-center font-mono text-[10px] tracking-widest uppercase border border-paper/30 rounded-full px-2 py-0.5 text-paper/70">
                OGL · 01
              </span>
            </Link>
            <p className="text-sm text-steel leading-relaxed font-body max-w-sm">
              Bringing warm, authentic, and delicious home-style tiffin delivery straight to your doorstep. Experience Ongole's finest flavors.
            </p>
          </div>

          {/* Quick Links Section */}
          <div className="flex flex-col gap-4">
            <h4 className="font-display text-lg font-semibold text-white tracking-wide">Quick Links</h4>
            <ul className="flex flex-col gap-2.5 text-sm font-medium text-steel">
              <li>
                <Link to="/" className="hover:text-turmeric hover:translate-x-1 transition-all inline-block duration-200">
                  Explore Restaurants
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-turmeric hover:translate-x-1 transition-all inline-block duration-200">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-turmeric hover:translate-x-1 transition-all inline-block duration-200">
                  My Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Section */}
          <div className="flex flex-col gap-4">
            <h4 className="font-display text-lg font-semibold text-white tracking-wide">Contact Us</h4>
            <div className="flex flex-col gap-3.5 text-sm text-steel">
              <a 
                href="mailto:manoj123@gmail.com" 
                className="flex items-center gap-3 hover:text-turmeric group transition duration-200"
              >
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-turmeric/10 group-hover:text-turmeric transition duration-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <span>manoj123@gmail.com</span>
              </a>
              <a 
                href="tel:8639504646" 
                className="flex items-center gap-3 hover:text-turmeric group transition duration-200"
              >
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-turmeric/10 group-hover:text-turmeric transition duration-200">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <span>8639504646</span>
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-white/10 my-8" />

        {/* Bottom Footer info */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-steel/70">
          <p>© {new Date().getFullYear()} ManojFood. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <span className="text-chili">♥</span> in Ongole
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
