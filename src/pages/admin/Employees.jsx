import { useState, useEffect } from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import { Search, Filter, Pencil, Trash2, Plus } from "lucide-react";
import { createEmployee, getEmployees } from "../../services/employeeService";
import api from "../../services/api";
import toast from "react-hot-toast";

export default function Employees() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
    department: "",
  });

  const confirmDelete = async () => {
    try {
      setDeleting(true);

      await api.delete(`/users/employees/${deleteId}`);

      toast.success("Employé supprimé avec succès 🗑️");

      setDeleteId(null);
      fetchEmployees();
    } catch (error) {
      console.error(error);

      // 🔥 GESTION INTELLIGENTE ERREUR FK
      if (
        error.response?.data?.message?.includes("contrat") ||
        error.response?.data?.message?.includes("foreign key")
      ) {
        toast.error(
          "Impossible de supprimer cet employé : il est lié à des contrats ❌",
        );
      } else {
        toast.error(
          error.response?.data?.message || "Erreur lors de la suppression ❌",
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleteId(id);
  };

  const filteredEmployees = employees.filter((emp) => {
    const value = (search || "").toLowerCase().trim();

    // 🔥 sécuriser les champs
    const firstName = emp.firstName?.toLowerCase() || "";
    const lastName = emp.lastName?.toLowerCase() || "";
    const department = emp.department?.toLowerCase() || "";
    const email = emp.email?.toLowerCase() || "";
    const fullName = `${firstName} ${lastName}`;

    const matchSearch =
      firstName.includes(value) ||
      lastName.includes(value) ||
      fullName.includes(value) || // 🔥 IMPORTANT
      department.includes(value) ||
      email.includes(value);

    // 🔥 utiliser realStatus si existe
    const status = emp.realStatus || emp.status;

    const matchStatus = filters.status ? status === filters.status : true;

    const matchDepartment = filters.department
      ? emp.department === filters.department
      : true;

    return matchSearch && matchStatus && matchDepartment;
  });

  const handleEdit = (emp) => {
    setEditingId(emp.id);

    setForm({
      firstName: emp.firstName || "",
      lastName: emp.lastName || "",
      email: emp.email || "",
      position: emp.position || "",
      department: emp.department || "",
      status: emp.status || "active",
      joinDate: emp.joinDate
        ? new Date(emp.joinDate).toISOString().split("T")[0]
        : "",
      salary: emp.salary || "",
      password: "", // 🔥 important
    });

    setOpen(true);
  };

  const fetchEmployees = async () => {
    try {
      const data = await getEmployees();

      console.log("DATA BACKEND:", data);

      // 🔥 FIX SÉCURISÉ
      if (Array.isArray(data)) {
        setEmployees(data);
      } else if (Array.isArray(data.employees)) {
        setEmployees(data.employees);
      } else {
        setEmployees([]);
      }
    } catch (error) {
      console.error(error);
      setEmployees([]); // 🔥 éviter crash
    }
  };

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "123456", // temporaire
    position: "",
    department: "",
    status: "active",
    joinDate: "",
    salary: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 🔥 validation simple front
    if (!form.firstName || !form.lastName || !form.email) {
      return toast.error("Tous les champs obligatoires doivent être remplis");
    }

    try {
      setLoading(true);

      const payload = {
        ...form,
        salary: form.salary ? Number(form.salary) : 0,
        joinDate: form.joinDate || null,
      };

      // 🔥 UNE SEULE LOGIQUE
      if (editingId) {
        await api.put(`/users/employees/${editingId}`, payload);
        toast.success("Employé modifié avec succès 🎉");
      } else {
        await createEmployee(payload);
        toast.success("Employé créé avec succès 🚀");
      }

      // 🔥 refresh après action
      await fetchEmployees();

      // 🔥 fermer modal
      setOpen(false);

      // 🔥 reset form
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        password: "123456",
        position: "",
        department: "",
        status: "active",
        joinDate: "",
        salary: "",
      });

      setEditingId(null); // 🔥 IMPORTANT
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message || "Erreur lors de l'opération ❌",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <AdminLayout>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Gestion des employés
          </h1>
          <p className="text-gray-500 text-sm">
            Gérez les membres de votre équipe et leurs informations
          </p>
        </div>

        <button
          onClick={() => {
            setEditingId(null); // 🔥 IMPORTANT
            setForm({
              firstName: "",
              lastName: "",
              email: "",
              password: "123456",
              position: "",
              department: "",
              status: "active",
              joinDate: "",
              salary: "",
            });
            setOpen(true);
          }}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-500 transition shadow-sm"
        >
          <Plus size={16} />
          Ajouter un employé
        </button>
      </div>

      {/* ✅ MODAL (MAINTENANT AU BON ENDROIT) */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-lg">
            <h2 className="text-lg font-semibold mb-4">Ajouter un employé</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input
                  name="firstName"
                  value={form.firstName}
                  placeholder="Prénom"
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                  required
                />

                <input
                  name="lastName"
                  value={form.lastName}
                  placeholder="Nom"
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                  required
                />
              </div>

              <input
                name="email"
                value={form.email}
                placeholder="Email"
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
                required
              />

              <div className="grid grid-cols-2 gap-4">
                <input
                  name="position"
                  value={form.position}
                  placeholder="Poste"
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                />

                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                >
                  <option value="">Département</option>
                  <option value="RH">RH</option>
                  <option value="IT">IT</option>
                  <option value="Finance">Finance</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                >
                  <option value="active">Actif</option>
                  <option value="leave">En congé</option>
                </select>

                <input
                  type="date"
                  name="joinDate"
                  value={form.joinDate}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                />
              </div>

              <input
                type="number"
                name="salary"
                value={form.salary}
                placeholder="Salaire annuel"
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 bg-gray-100 rounded-lg"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg disabled:opacity-50"
                >
                  {loading ? "Création..." : "Ajouter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECHERCHE */}
      <div className="mb-6">
        {/* TOP BAR */}
        <div className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between">
          {/* SEARCH */}
          <div className="flex items-center gap-3 w-full max-w-md bg-gray-50 px-3 py-2 rounded-lg">
            <Search size={18} className="text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, email ou département..."
              className="w-full bg-transparent outline-none text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* BUTTON */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg text-sm hover:bg-gray-200 transition"
          >
            <Filter size={16} />
            Filtres
          </button>
        </div>

        {/* FILTER PANEL */}
        {showFilters && (
          <div className="bg-white p-4 rounded-2xl shadow-sm mt-3 flex gap-4 items-center">
            {/* STATUT */}
            <select
              className="border rounded-lg px-3 py-2 text-sm"
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
            >
              <option value="">Tous les statuts</option>
              <option value="active">Actif</option>
              <option value="leave">En congé</option>
            </select>

            {/* DEPARTEMENT */}
            <select
              className="border rounded-lg px-3 py-2 text-sm"
              value={filters.department}
              onChange={(e) =>
                setFilters({ ...filters, department: e.target.value })
              }
            >
              <option value="">Tous les départements</option>
              <option value="RH">RH</option>
              <option value="IT">IT</option>
              <option value="Finance">Finance</option>
              <option value="Marketing">Marketing</option>
            </select>

            {/* RESET */}
            <button
              onClick={() => setFilters({ status: "", department: "" })}
              className="px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4">
          <h2 className="font-medium text-gray-700">Tous les employés</h2>
          <p className="text-sm text-gray-400">
            {filteredEmployees.length} employé(s) trouvé(s)
          </p>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              <th className="px-6 py-3">Nom</th>
              <th>Email</th>
              <th>Poste</th>
              <th>Département</th>
              <th>Statut</th>
              <th>Date d'entrée</th>
              <th className="px-6">Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployees.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-10 text-gray-400">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-lg">😕</span>
                    <span>Aucun employé trouvé</span>
                  </div>
                </td>
              </tr>
            ) : (
              filteredEmployees.map((emp) => (
                <tr
                  key={emp.id}
                  className="border-t hover:bg-gray-50 transition group"
                >
                  {/* 👤 EMPLOYE */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {/* avatar */}
                      <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-semibold">
                        {emp.firstName?.[0]}
                        {emp.lastName?.[0]}
                      </div>

                      <div className="flex flex-col">
                        <span className="font-medium text-gray-800">
                          {emp.firstName} {emp.lastName}
                        </span>
                        <span className="text-xs text-gray-400">
                          ID: {emp.id}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* 📧 EMAIL */}
                  <td className="text-gray-500 text-sm">{emp.email || "-"}</td>

                  {/* 💼 POSTE */}
                  <td className="text-sm text-gray-700">
                    {emp.position || "-"}
                  </td>

                  {/* 🏢 DEPARTEMENT */}
                  <td>
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 text-xs rounded-md">
                      {emp.department || "-"}
                    </span>
                  </td>

                  {/* 🚦 STATUT */}
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`flex items-center gap-1 px-2 py-1 text-xs rounded-full font-medium w-fit ${
                          emp.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {emp.status === "active" ? "Actif" : "En congé"}
                      </span>

                      {emp.hasActiveContract && (
                        <span className="text-xs text-blue-600 font-medium flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                          Contrat actif
                        </span>
                      )}
                    </div>
                  </td>

                  {/* 📅 DATE */}
                  <td className="text-gray-500 text-sm">
                    {emp.joinDate
                      ? new Date(emp.joinDate).toLocaleDateString()
                      : "-"}
                  </td>

                  {/* ⚙️ ACTIONS */}
                  <td className="px-6 py-4">
                    <div className="flex gap-2 opacity-70 group-hover:opacity-100 transition">
                      <button
                        onClick={() => handleEdit(emp)}
                        className="p-2 rounded-lg hover:bg-blue-100 text-blue-600 transition"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(emp.id)}
                        disabled={emp.hasActiveContract}
                        className={`p-2 rounded-lg transition ${
                          emp.hasActiveContract
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "hover:bg-red-100 text-red-600"
                        }`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {/* 🔥 MODAL DELETE (ICI EXACTEMENT) */}
        {deleteId && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-sm text-center">
              <h2 className="text-lg font-semibold text-gray-800 mb-2">
                Supprimer cet employé ?
              </h2>

              <p className="text-sm text-gray-500 mb-6">
                Cette action est irréversible ⚠️
              </p>

              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setDeleteId(null)}
                  className="px-4 py-2 bg-gray-100 rounded-lg"
                >
                  Annuler
                </button>

                <button
                  onClick={confirmDelete}
                  disabled={deleting}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg disabled:opacity-50"
                >
                  {deleting ? "Suppression..." : "Supprimer"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

/* BADGE STATUT */
function StatusBadge({ status }) {
  return status === "active" ? (
    <span className="bg-green-100 text-green-600 px-2 py-1 text-xs rounded-full font-medium">
      Actif
    </span>
  ) : (
    <span className="bg-yellow-100 text-yellow-600 px-2 py-1 text-xs rounded-full font-medium">
      En congé
    </span>
  );
}
