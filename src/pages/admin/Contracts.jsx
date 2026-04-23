import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { TrendingUp, Users, FileText, AlertTriangle } from "lucide-react";
import AdminLayout from "../../components/layout/AdminLayout";
import {
  getContracts,
  deleteContract,
  updateContract,
  createContract,
} from "../../services/contractsService";

import { getEmployees } from "../../services/employeeService";

export default function Contracts() {
  const [tab, setTab] = useState("all");
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({
    type: "",
    salary: "",
    startDate: "",
    endDate: "",
    employeeId: "",
  });

  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // 🔥 FETCH
  const fetchAll = async () => {
    try {
      const [contractsRes, employeesRes] = await Promise.all([
        getContracts(),
        getEmployees(),
      ]);
      console.log("EMPLOYEES 👉", employeesRes);
      setData(contractsRes);

      setEmployees(employeesRes);
    } catch (err) {
      console.error("Erreur API:", err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAll();
  }, []);

  // ✅ LOADING
  if (!data) {
    return (
      <AdminLayout>
        <div className="p-6">Chargement...</div>
      </AdminLayout>
    );
  }

  // 🔥 FILTER GLOBAL (search + tabs)
  const filteredContracts = (data.contracts || [])
    .filter((c) => {
      const emp = employees.find((e) => e.id === c.employeeId);
      const name = emp ? `${emp.firstName} ${emp.lastName}` : "";

      return name.toLowerCase().includes(search.toLowerCase());
    })
    .filter((c) => {
      const now = new Date();
      const start = new Date(c.startDate);
      const end = c.endDate ? new Date(c.endDate) : null;

      let status = "Actif";

      if (start > now) {
        status = "En attente";
      } else if (end && end < now) {
        status = "Expiré";
      }

      if (tab === "Tous") return true;
      if (tab === "Actifs") return status === "Actif";
      if (tab === "Expirés") return status === "Expiré";
      if (tab === "En attente") return status === "En attente";

      return true;
    });

  const handleRenew = (c) => {
    setIsEdit(false); // 🔥 IMPORTANT (nouveau contrat)

    setForm({
      type: c.type,
      salary: c.salary,
      startDate: c.endDate
        ? new Date(
            new Date(c.endDate).setDate(new Date(c.endDate).getDate() + 1),
          )
            .toISOString()
            .split("T")[0]
        : "",
      endDate: "",
      employeeId: c.employeeId,
    });

    setOpen(true);
  };

  // ✏️ UPDATE
  const handleEdit = (c) => {
    setIsEdit(true);
    setCurrentId(c.id);

    setForm({
      type: c.type || "",
      salary: c.salary || "",
      startDate: c.startDate
        ? new Date(c.startDate).toISOString().split("T")[0]
        : "",
      endDate: c.endDate ? new Date(c.endDate).toISOString().split("T")[0] : "",
      employeeId: String(c.employeeId || c.employee?.id || ""),
    });

    setOpen(true);
  };

  // ❌ DELETE
  const handleDelete = async (id) => {
    try {
      const result = await Swal.fire({
        title: "Supprimer ce contrat ?",
        text: "Cette action est irréversible",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#1e3a5f",
        cancelButtonColor: "#d33",
        confirmButtonText: "Oui, supprimer",
        cancelButtonText: "Annuler",
      });

      if (!result.isConfirmed) return;

      await deleteContract(id);

      await Swal.fire({
        title: "Supprimé !",
        text: "Le contrat a été supprimé",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });

      fetchAll();
    } catch (err) {
      console.error(err);

      Swal.fire({
        title: "Erreur",
        text: "Une erreur est survenue",
        icon: "error",
      });
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      // ✅ VALIDATION
      if (!form.type || !form.salary || !form.startDate || !form.employeeId) {
        return Swal.fire({
          icon: "warning",
          title: "Champs requis",
          text: "Veuillez remplir tous les champs obligatoires",
        });
      }

      const payload = {
        ...form,
        salary: Number(form.salary),
        employeeId: Number(form.employeeId),
        startDate: new Date(form.startDate),
        endDate: form.endDate ? new Date(form.endDate) : null,
      };

      if (isEdit) {
        await updateContract(currentId, payload);

        await Swal.fire({
          icon: "success",
          title: "Contrat modifié",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        await createContract(payload);

        await Swal.fire({
          icon: "success",
          title: "Contrat créé",
          timer: 1500,
          showConfirmButton: false,
        });
      }

      // ✅ RESET
      setOpen(false);
      setIsEdit(false);
      setCurrentId(null);

      setForm({
        type: "",
        salary: "",
        startDate: "",
        endDate: "",
        employeeId: "",
      });

      fetchAll();
    } catch (err) {
      console.error(err);

      Swal.fire({
        icon: "error",
        title: "Erreur",
        text: "Une erreur est survenue",
      });
    }
  };

  return (
    <AdminLayout>
      <div className="p-2">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Gestion des contrats</h1>
            <p className="text-gray-500">
              Gérer et suivre tous les contrats des employés
            </p>
          </div>

          <button
            onClick={() => {
              setIsEdit(false);
              setCurrentId(null);
              setForm({
                type: "",
                salary: "",
                startDate: "",
                endDate: "",
                employeeId: "",
              });
              setOpen(true);
            }}
            className="bg-[#1e3a5f] text-white px-4 py-2 rounded-lg text-sm shadow hover:opacity-90 transition"
          >
            + Nouveau contrat
          </button>
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-4 gap-6 mb-6">
          <Card title="Total Contrats" value={data.total || 0} />
          <Card title="Actifs" value={data.active || 0} />
          <Card title="Expirés" value={data.expired || 0} />
          <Card title="En attente" value={data.pending || 0} />
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="font-semibold">Tous les contrats</h2>
              <p className="text-sm text-gray-400">
                {filteredContracts.length} résultats
              </p>
            </div>

            <input
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border px-3 py-2 rounded-lg text-sm w-64"
            />
          </div>

          {/* TABS */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
            {["Tous", "Actifs", "Expirés", "En attente"].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm ${
                  tab === t ? "bg-white shadow font-medium" : "text-gray-500"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* TABLE */}
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="text-left px-4 py-3">Employé</th>
                <th className="text-left px-4 py-3">Département</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-left px-4 py-3">Début</th>
                <th className="text-left px-4 py-3">Fin</th>
                <th className="text-left px-4 py-3">Salaire</th>
                <th className="text-left px-4 py-3">Statut</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>

            <tbody>
              {filteredContracts.map((c) => {
                const now = new Date();
                const start = new Date(c.startDate);
                const end = c.endDate ? new Date(c.endDate) : null;

                let status = "Actif";

                if (start > now) {
                  status = "En attente";
                } else if (end && end < now) {
                  status = "Expiré";
                }

                // 🔥 badge dynamique
                const statusStyle =
                  status === "Actif"
                    ? "bg-green-100 text-green-600"
                    : status === "Expiré"
                      ? "bg-red-100 text-red-600"
                      : "bg-yellow-100 text-yellow-600";

                // 🔥 éviter find multiple
                const emp = employees.find((e) => e.id === c.employeeId);

                return (
                  <tr
                    key={c.id}
                    className="border-t hover:bg-gray-50 transition"
                  >
                    {/* EMPLOYE */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-800">
                          {emp
                            ? `${emp.firstName} ${emp.lastName}`
                            : "Nom inconnu"}
                        </span>
                      </div>
                    </td>

                    {/* DEPARTEMENT */}
                    <td className="px-4 py-3">
                      <span className="bg-gray-100 text-gray-600 px-2 py-1 text-xs rounded-md">
                        {c.employee?.department || "N/A"}
                      </span>
                    </td>

                    {/* TYPE */}
                    <td className="px-4 py-3">
                      <span className="bg-blue-50 text-blue-600 px-2 py-1 text-xs rounded-md font-medium">
                        {c.type}
                      </span>
                    </td>

                    {/* DATE DEBUT */}
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(c.startDate).toLocaleDateString()}
                    </td>

                    {/* DATE FIN */}
                    <td className="px-4 py-3 text-gray-600">
                      {c.endDate ? (
                        new Date(c.endDate).toLocaleDateString()
                      ) : (
                        <span className="text-green-600 font-medium">
                          En cours
                        </span>
                      )}
                    </td>

                    {/* SALAIRE */}
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      {Number(c.salary).toLocaleString()} €
                    </td>

                    {/* STATUT */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        {/* statut contrat */}
                        <span
                          className={`px-2 py-1 text-xs rounded-full font-medium w-fit ${statusStyle}`}
                        >
                          {status}
                        </span>

                        {/* statut employé */}
                        {emp?.status === "leave" && (
                          <span className="text-xs text-orange-500 flex items-center gap-1">
                            ⚠️ En congé
                          </span>
                        )}
                      </div>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-4 py-3 flex gap-2">
                      <button
                        onClick={() => handleEdit(c)}
                        className="p-2 rounded-lg hover:bg-blue-100 text-blue-600 transition"
                      >
                        ✏️
                      </button>

                      <button
                        onClick={() => handleDelete(c.id)}
                        className="p-2 rounded-lg hover:bg-red-100 text-red-600 transition"
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {open && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-999"
            onClick={() => {
              setOpen(false);
              setIsEdit(false);
              setCurrentId(null);
            }}
          >
            <div
              className="bg-white p-6 rounded-2xl w-100 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-semibold mb-4">
                {isEdit ? "Modifier le contrat" : "Nouveau contrat"}
              </h2>

              <div className="space-y-3">
                <input
                  name="type"
                  placeholder="Type (CDI, CDD...)"
                  value={form.type}
                  onChange={handleChange}
                  className="border p-2 w-full rounded-lg"
                />

                <input
                  name="salary"
                  placeholder="Salaire"
                  value={form.salary}
                  onChange={handleChange}
                  className="border p-2 w-full rounded-lg"
                />

                <select
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
                  className="border p-2 w-full rounded-lg"
                >
                  <option value="">Choisir employé</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.firstName} {e.lastName}
                    </option>
                  ))}
                </select>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="border p-2 w-full rounded-lg"
                />

                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  className="border p-2 w-full rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <button
                  onClick={() => setOpen(false)}
                  className="border px-3 py-2 rounded-lg"
                >
                  Annuler
                </button>

                <button
                  onClick={handleSubmit}
                  className="bg-[#1e3a5f] text-white px-3 py-2 rounded-lg"
                >
                  {isEdit ? "Modifier" : "Créer"}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-2xl p-5">
          {/* HEADER */}
          <div className="flex items-start gap-3 mb-4">
            <div className="text-yellow-600 text-lg">⚠️</div>
            <div>
              <h3 className="font-semibold text-yellow-800">
                Contrats bientôt expirés
              </h3>
              <p className="text-sm text-yellow-700">
                Les contrats suivants expirent dans les 90 prochains jours
              </p>
            </div>
          </div>

          {/* LISTE */}
          <div className="space-y-3">
            {data.expiringSoon?.length === 0 ? (
              <p className="text-sm text-gray-500">
                Aucun contrat à surveiller
              </p>
            ) : (
              data.expiringSoon.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between bg-white border rounded-xl px-4 py-3 shadow-sm"
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-800">
                      {c.employee?.firstName} {c.employee?.lastName}
                    </span>
                    <span className="text-sm text-gray-500">
                      Expire le : {new Date(c.endDate).toLocaleDateString()}
                    </span>
                  </div>

                  <button
                    onClick={() => handleRenew(c)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
                  >
                    Renouveler
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

/* CARD */
function Card({ title, value }) {
  // 🔥 config par type
  const config = {
    "Total contrats": {
      color: "bg-blue-50 text-blue-600",
      icon: <FileText size={18} />,
    },
    Actifs: {
      color: "bg-green-50 text-green-600",
      icon: <TrendingUp size={18} />,
    },
    Expirés: {
      color: "bg-red-50 text-red-600",
      icon: <AlertTriangle size={18} />,
    },
    "En attente": {
      color: "bg-yellow-50 text-yellow-600",
      icon: <Users size={18} />,
    },
  };

  const current = config[title] || {
    color: "bg-gray-100 text-gray-600",
    icon: <FileText size={18} />,
  };

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm hover:shadow-md transition flex items-center justify-between">
      {/* LEFT */}
      <div className="flex flex-col">
        <p className="text-gray-500 text-sm">{title}</p>
        <h2 className="text-2xl font-semibold text-gray-800">{value}</h2>
      </div>

      {/* ICON */}
      <div
        className={`w-10 h-10 flex items-center justify-center rounded-xl ${current.color}`}
      >
        {current.icon}
      </div>
    </div>
  );
}
