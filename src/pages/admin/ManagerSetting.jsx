import { useState, useEffect } from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import { getUsers, deleteUser } from "../../services/userSetting";

export default function ManagerSetting() {
  const [tab, setTab] = useState("users");

  const [data, setData] = useState({
    users: [],
    admin: 0,
    manager: 0,
    employee: 0,
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await getUsers();
      setData(res);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    try {
      if (!confirm("Supprimer cet utilisateur ?")) return;
      await deleteUser(id);
      fetchUsers();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <AdminLayout>
      <div className="p-4 space-y-6">
        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">
              Gestion des utilisateurs
            </h1>
            <p className="text-gray-500">
              Gérer les comptes, rôles et permissions
            </p>
          </div>

          <button className="bg-[#1e3a5f] hover:bg-[#162c47] text-white px-4 py-2 rounded-xl shadow-sm transition">
            + Ajouter utilisateur
          </button>
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card title="Administrateurs" value={data.admin} color="red" />
          <Card title="Managers" value={data.manager} color="blue" />
          <Card title="Employés" value={data.employee} color="green" />
        </div>

        {/* TABS */}
        <div className="flex bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setTab("users")}
            className={`flex-1 py-2 rounded-lg text-sm transition ${
              tab === "users" ? "bg-white shadow font-medium" : "text-gray-500"
            }`}
          >
            Comptes utilisateurs
          </button>

          <button
            onClick={() => setTab("permissions")}
            className={`flex-1 py-2 rounded-lg text-sm transition ${
              tab === "permissions"
                ? "bg-white shadow font-medium"
                : "text-gray-500"
            }`}
          >
            Permissions
          </button>
        </div>

        {/* TABLE */}
        {tab === "users" && (
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h2 className="font-semibold text-gray-800">
              Comptes utilisateurs
            </h2>
            <p className="text-sm text-gray-400 mb-4">
              Gérer les comptes et leurs rôles
            </p>

            <table className="w-full text-sm">
              <thead className="text-gray-500 text-left text-xs uppercase">
                <tr>
                  <th className="py-3">Nom</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>Dernière connexion</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {data.users?.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-6 text-gray-400">
                      Aucun utilisateur
                    </td>
                  </tr>
                ) : (
                  data.users.map((u) => (
                    <tr
                      key={u.id}
                      className="border-t hover:bg-gray-50 transition"
                    >
                      <td className="py-3 font-medium text-gray-800">
                        {u.name}
                      </td>

                      <td className="text-gray-500">{u.email}</td>

                      <td>
                        <RoleBadge role={u.role} />
                      </td>

                      <td>
                        <StatusBadge status={u.status} />
                      </td>

                      <td className="text-gray-500 text-xs">
                        {u.lastLogin
                          ? new Date(u.lastLogin).toLocaleString()
                          : "-"}
                      </td>

                      <td className="flex gap-2">
                        <button className="p-2 rounded-lg hover:bg-blue-100 text-blue-600 transition">
                          ✏️
                        </button>

                        <button
                          onClick={() => handleDelete(u.id)}
                          className="p-2 rounded-lg hover:bg-red-100 text-red-600 transition"
                        >
                          🗑
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

/* CARD */
function Card({ title, value, color }) {
  const colors = {
    red: "bg-red-100 text-red-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
  };

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm hover:shadow-md transition flex justify-between items-center">
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <h2 className="text-2xl font-semibold text-gray-800">{value}</h2>
      </div>

      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}
      >
        👤
      </div>
    </div>
  );
}

/* ROLE */
function RoleBadge({ role }) {
  const styles = {
    admin: "bg-red-100 text-red-600",
    manager: "bg-blue-900 text-white",
    employee: "bg-green-100 text-green-600",
  };

  const labels = {
    admin: "Admin",
    manager: "Manager",
    employee: "Employé",
  };

  return (
    <span className={`px-2 py-1 rounded text-xs font-medium ${styles[role]}`}>
      {labels[role]}
    </span>
  );
}

/* STATUS */
function StatusBadge({ status }) {
  const styles = {
    active: "bg-green-100 text-green-600",
    inactive: "bg-gray-200 text-gray-600",
  };

  return (
    <span className={`px-2 py-1 rounded text-xs ${styles[status]}`}>
      {status === "active" ? "Actif" : "Inactif"}
    </span>
  );
}
