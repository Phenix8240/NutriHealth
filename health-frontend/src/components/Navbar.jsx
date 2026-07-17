import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Meals", to: "/meals" },
  { label: "Fitness", to: "/fitness" },
  { label: "NutriDoctor", to: "/nutridoctor" },
];
function initialsOf(name) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  function closeAllMenus() {
    setMenuOpen(false);
    setOpen(false);
  }

  function handleLogout() {
    logout();
    closeAllMenus();
    navigate("/", { replace: true });
  }

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur border-b border-[var(--color-border)]">
      <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group" onClick={closeAllMenus}>
          <span className="w-9 h-9 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white font-display font-semibold text-sm">
            N
          </span>
          <span className="font-display text-xl font-semibold text-[var(--color-primary-dark)]">
            NutriHealth
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className="text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary-dark)] transition-colors"
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop right side: auth state */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 pl-2 pr-4 py-2 rounded-full border border-[var(--color-border)] hover:bg-[var(--color-primary-light)] transition-colors"
              >
                <span className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-xs font-semibold">
                  {initialsOf(user.fullName)}
                </span>
                <span className="text-sm font-semibold text-[var(--color-primary-dark)]">
                  {user.fullName}
                </span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-[var(--color-border)] py-2">
                  <Link
                    to="/dashboard"
                    className="block px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-primary-light)]"
                    onClick={() => setMenuOpen(false)}
                  >
                    My dashboard
                  </Link>
                  <Link
                    to="/meal-plan"
                    className="block px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-primary-light)]"
                    onClick={() => setMenuOpen(false)}
                  >
                    Meal plan
                  </Link>


                  <Link
                    to="/fitness"
                    className="block px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-primary-light)]"
                    onClick={() => setMenuOpen(false)}
                  >
                    Fitness
                  </Link>
                  <Link
                    to="/nutridoctor"
                    className="block px-4 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-primary-light)]"
                    onClick={() => setMenuOpen(false)}
                  >
                    NutriDoctor
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-[#C05A3B] hover:bg-[#FBEAE3]"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-[var(--color-primary-dark)] px-4 py-2 rounded-full hover:bg-[var(--color-primary-light)] transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="text-sm font-semibold text-white bg-[var(--color-primary)] px-5 py-2.5 rounded-full hover:bg-[var(--color-primary-dark)] transition-colors"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg border border-[var(--color-border)]"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <span className="sr-only">Menu</span>
          <div className="space-y-1.5">
            <span className="block w-5 h-0.5 bg-[var(--color-text)]" />
            <span className="block w-5 h-0.5 bg-[var(--color-text)]" />
            <span className="block w-5 h-0.5 bg-[var(--color-text)]" />
          </div>
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-[var(--color-border)] bg-white px-6 py-6 space-y-4">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="block text-sm font-medium text-[var(--color-text)]"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}

          <div className="pt-4 flex flex-col gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-1">
                  <span className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-xs font-semibold">
                    {initialsOf(user.fullName)}
                  </span>
                  <span className="text-sm font-semibold text-[var(--color-primary-dark)]">
                    {user.fullName}
                  </span>
                </div>
                <Link
                  to="/dashboard"
                  className="text-center text-sm font-semibold text-[var(--color-primary-dark)] px-4 py-2.5 rounded-full border border-[var(--color-border)]"
                  onClick={() => setOpen(false)}
                >
                  My dashboard
                </Link>
                <Link
                  to="/meal-plan"
                  className="text-center text-sm font-semibold text-[var(--color-primary-dark)] px-4 py-2.5 rounded-full border border-[var(--color-border)]"
                  onClick={() => setOpen(false)}
                >
                  Meal plan
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-center text-sm font-semibold text-white bg-[#C05A3B] px-4 py-2.5 rounded-full"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-center text-sm font-semibold text-[var(--color-primary-dark)] px-4 py-2.5 rounded-full border border-[var(--color-border)]"
                  onClick={() => setOpen(false)}
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="text-center text-sm font-semibold text-white bg-[var(--color-primary)] px-4 py-2.5 rounded-full"
                  onClick={() => setOpen(false)}
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}