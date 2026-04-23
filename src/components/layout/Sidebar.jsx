import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useContext } from "react";
import { getCurrentUser } from "../../services/authService";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  CreditCard,
  Clock,
  Shield,
  LogOut,
} from "lucide-react";

export default function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);
  const [user, setUser] = useState(null);

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
    { name: "Employés", icon: Users, path: "/admin/employees" },
    { name: "Contrats", icon: FileText, path: "/admin/contracts" },
    { name: "Absences", icon: Calendar, path: "/admin/absences" },
    { name: "Paie", icon: CreditCard, path: "/admin/payroll" },
    { name: "Planning", icon: Clock, path: "/admin/planning" },
    { name: "Utilisateurs", icon: Shield, path: "/admin/ManagerSetting" },
  ];

  const handleLogout = () => {
    logout(); // 🔥 supprime token + user
    navigate("/", { replace: true }); // 🔥 redirection propre
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getCurrentUser();
        setUser(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchUser();
  }, []);

  return (
    <div className="w-64 h-screen bg-[#1e3a5f] flex flex-col justify-between text-white">
      {/* TOP */}
      <div>
        {/* LOGO */}
        <div className="flex items-center gap-3 px-6 py-5">
          <div className="bg-[#d4af37] text-[#1e3a5f] w-10 h-10 flex items-center justify-center rounded-xl font-bold shadow">
            HR
          </div>
          <span className="font-semibold text-lg">HRMS Pro</span>
        </div>

        {/* MENU */}
        <nav className="px-3 mt-2 space-y-1">
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-white text-[#1e3a5f] shadow"
                    : "text-gray-300 hover:bg-[#2a4a73] hover:text-white"
                }`
              }
            >
              <item.icon size={18} />
              <span className="text-sm">{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* PROFILE */}
      <div className="px-4 py-4">
        <div className="bg-[#2a4a73] rounded-xl p-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">
              {user
                ? `${user.employee?.firstName || ""} ${
                    user.employee?.lastName || ""
                  }`
                : "Loading..."}
            </p>
            <p className="text-xs text-gray-300">Directrice RH</p>
          </div>

          <button
            className="text-gray-300 hover:text-red-400 transition"
            onClick={handleLogout}
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
