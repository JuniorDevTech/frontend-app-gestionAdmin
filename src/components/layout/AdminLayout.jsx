import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function AdminLayout({ children }) {
  return (
    <div className="flex h-screen">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Navbar />

        {/* ✅ ESPACE + DESIGN */}
        <main className="flex-1 px-6 pb-6 pt-4 overflow-y-auto">
          <div className="max-w-7xl mx-auto bg-white rounded-2xl p-6 shadow-sm">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
