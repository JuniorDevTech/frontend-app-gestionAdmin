import { useState, useEffect } from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import {
  getAbsences,
  updateAbsenceStatus,
} from "../../services/absenceService";

export default function Absences() {
  const [data, setData] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    requests: [],
  });

  const [tab, setTab] = useState("all");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchAbsences();
  }, []);

  const fetchAbsences = async () => {
    try {
      const res = await getAbsences(); // ✅ FIX
      setData(res);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await updateAbsenceStatus(id, status); // ✅ FIX
      fetchAbsences();
    } catch (error) {
      console.error(error);
    }
  };

  // ✅ FILTRE
  const filtered = data.requests?.filter((r) => {
    if (tab === "all") return true;
    return r.status === tab;
  });

  const getDaysWithAbsence = () => {
    const days = {};

    data.requests?.forEach((r) => {
      if (r.status !== "approved") return; // 🔥 seulement approuvées

      const start = new Date(r.start);
      const end = new Date(r.end);

      let current = new Date(start);

      while (current <= end) {
        const day = current.getDate();
        days[day] = true;

        current.setDate(current.getDate() + 1);
      }
    });

    return days;
  };

  const absenceDays = getDaysWithAbsence();

  const today = new Date();

  const monthName = today.toLocaleString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  return (
    <AdminLayout>
      <div className="p-2 h-full flex flex-col">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Gestion des absences</h1>
            <p className="text-gray-500">
              Suivre et gérer les absences des employés
            </p>
          </div>
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-4 gap-6 mb-6">
          <Card title="Total demandes" value={data.total} />
          <Card title="En attente" value={data.pending} />
          <Card title="Approuvées" value={data.approved} />
          <Card title="Rejetées" value={data.rejected} />
        </div>

        {/* GRID */}
        <div className="grid grid-cols-3 gap-6 flex-1">
          {/* CALENDAR */}
          <div className="bg-white p-5 rounded-2xl shadow-sm">
            <h2 className="font-semibold mb-1">Calendrier</h2>
            <p className="text-sm text-gray-400 mb-4">Absences approuvées</p>

            <div className="border rounded-xl p-4 text-center">
              <p className="mb-2 font-medium capitalize">{monthName}</p>

              <div className="grid grid-cols-7 text-sm gap-2">
                {["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"].map((d) => (
                  <span key={d} className="text-gray-400">
                    {d}
                  </span>
                ))}

                {[...Array(31)].map((_, i) => {
                  const day = i + 1;
                  const hasAbsence = absenceDays[day];

                  return (
                    <div
                      key={i}
                      className={`p-2 rounded text-sm ${
                        hasAbsence
                          ? "bg-green-500 text-white font-medium"
                          : "text-gray-700"
                      }`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* REQUESTS */}
          <div className="col-span-2 bg-white p-5 rounded-2xl shadow-sm">
            <h2 className="font-semibold mb-1">Demandes d'absence</h2>
            <p className="text-sm text-gray-400 mb-4">
              Examiner et gérer les demandes
            </p>

            {/* TABS */}
            <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
              {["all", "pending", "approved", "rejected"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-2 rounded-lg text-sm ${
                    tab === t ? "bg-white shadow font-medium" : "text-gray-500"
                  }`}
                >
                  {t === "all" && "Tous"}
                  {t === "pending" && "En attente"}
                  {t === "approved" && "Approuvées"}
                  {t === "rejected" && "Rejetées"}
                </button>
              ))}
            </div>

            {/* LIST */}
            {filtered?.map((r) => (
              <div key={r.id} className="border rounded-xl p-4 mb-3">
                <div className="flex justify-between">
                  <div>
                    <p className="font-medium">{r.name}</p>
                    <p className="text-sm text-gray-500">{r.type}</p>
                  </div>

                  <StatusBadge status={r.status} />
                </div>

                <div className="grid grid-cols-2 mt-3 text-sm">
                  <div>
                    <p className="text-gray-400">Date début</p>
                    <p>{new Date(r.start).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Date fin</p>
                    <p>{new Date(r.end).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="mt-3 text-sm">
                  <p className="text-gray-400">Motif</p>
                  <p>{r.reason}</p>
                </div>

                {r.status === "pending" && (
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleStatus(r.id, "approved")}
                      className="bg-green-500 text-white px-3 py-1 rounded-lg"
                    >
                      Approuver
                    </button>
                    <button
                      onClick={() => handleStatus(r.id, "rejected")}
                      className="border px-3 py-1 rounded-lg"
                    >
                      Rejeter
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

/* CARD */
function Card({ title, value }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm flex justify-between">
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <h2 className="text-2xl font-semibold">{value}</h2>
      </div>
      <div className="bg-gray-100 w-10 h-10 rounded-lg flex items-center justify-center">
        📅
      </div>
    </div>
  );
}

/* STATUS */
function StatusBadge({ status }) {
  const styles = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-600",
    rejected: "bg-red-100 text-red-600",
  };

  const labels = {
    pending: "En attente",
    approved: "Approuvé",
    rejected: "Rejeté",
  };

  return (
    <span className={`px-2 py-1 rounded text-xs ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
