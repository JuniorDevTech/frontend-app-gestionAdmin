import { Bell, User } from "lucide-react";
import { useEffect, useState } from "react";
import { getCurrentUser } from "../../services/authService";

export default function Navbar() {
  const [user, setUser] = useState(null);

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
    <div className="h-16 bg-[#f8fafc] border-b border-gray-200 flex items-center justify-end px-6">
      <div className="flex items-center gap-4">
        {/* Notification */}
        <button className="relative p-2 rounded-full hover:bg-white transition">
          <Bell className="text-gray-600" size={18} />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
            3
          </span>
        </button>

        {/* Profile */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full shadow-sm cursor-pointer hover:shadow transition">
          <div className="w-8 h-8 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center">
            <User size={16} />
          </div>

          <span className="text-sm font-medium text-gray-700 hidden sm:block">
            {user ? ` ${user.employee?.lastName || ""}` : "Loading..."}
          </span>
        </div>
      </div>
    </div>
  );
}
