import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const links = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/add-expense", label: "Add Expense" },
  { path: "/history", label: "History" },
  { path: "/insights", label: "Insights" },
  { path: "/budget", label: "Budget" },
  { path: "/profile", label: "Profile" },
];

export default function Navbar() {
  const { logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
          FinanceAI
        </Link>
        <div className="hidden md:flex items-center gap-4">
          {links.map((link) => (
            <Link key={link.path} to={link.path}
              className={`text-sm font-medium transition-colors ${location.pathname === link.path
                ? "text-indigo-600 dark:text-indigo-400"
                : "text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"}`}>
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600">
            {isDark ? "☀️" : "🌙"}
          </button>
          <button onClick={handleLogout}
            className="px-3 py-1.5 text-sm bg-red-50 dark:bg-red-900 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-100">
            Logout
          </button>
        </div>
      </div>
      <div className="md:hidden flex overflow-x-auto gap-4 px-4 pb-3">
        {links.map((link) => (
          <Link key={link.path} to={link.path}
            className={`text-xs whitespace-nowrap font-medium ${location.pathname === link.path
              ? "text-indigo-600 dark:text-indigo-400"
              : "text-gray-500 dark:text-gray-400"}`}>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
