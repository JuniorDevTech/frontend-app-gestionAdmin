import { useState } from "react";
import AdminLayout from "../../components/layout/AdminLayout";

export default function Planning() {
  const [tab, setTab] = useState("all");

  const tasks = [
    {
      title: "Finaliser les évaluations trimestrielles",
      desc: "Finaliser les évaluations de performance",
      assigned: "Sarah Johnson",
      due: "2024-04-15",
      category: "RH",
      priority: "high",
      status: "inprogress",
    },
    {
      title: "Mettre à jour le manuel employé",
      desc: "Mettre à jour la documentation interne",
      assigned: "Lisa Anderson",
      due: "2024-04-20",
      category: "Documentation",
      priority: "medium",
      status: "todo",
    },
  ];

  const filtered = tasks.filter((t) => {
    if (tab === "all") return true;
    return t.status === tab;
  });

  return (
    <AdminLayout>
      <div className="p-2 space-y-6">
        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold">Planning & Tâches</h1>
            <p className="text-gray-500">
              Gérer les horaires et les tâches de l'équipe
            </p>
          </div>

          <button className="bg-[#1e3a5f] text-white px-4 py-2 rounded-lg">
            + Nouvelle tâche
          </button>
        </div>

        {/* PLANNING */}
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="font-semibold">Planning hebdomadaire</h2>
          <p className="text-sm text-gray-400 mb-4">Planning de la semaine</p>

          <div className="grid grid-cols-5 gap-4">
            {["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"].map(
              (day, i) => (
                <div key={i}>
                  <div className="bg-gray-100 text-center py-2 rounded-lg mb-2 font-medium">
                    {day}
                  </div>

                  <div className="space-y-2">
                    {i !== 4 ? (
                      <div className="border rounded-xl p-3">
                        <div className="flex justify-between">
                          <p className="font-medium text-sm">Tâche exemple</p>
                          <span className="bg-blue-900 text-white text-xs px-2 py-0.5 rounded">
                            Shift
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">09:00 - 17:00</p>
                      </div>
                    ) : (
                      <div className="border-dashed border p-4 text-center text-sm text-gray-400 rounded-xl">
                        Aucun événement
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
          </div>
        </div>

        {/* TASKS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="font-semibold">Gestion des tâches</h2>
          <p className="text-sm text-gray-400 mb-4">
            Suivre et gérer les tâches assignées
          </p>

          {/* TABS */}
          <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
            {["all", "todo", "inprogress", "done"].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm ${
                  tab === t ? "bg-white shadow font-medium" : "text-gray-500"
                }`}
              >
                {t === "all" && "Toutes"}
                {t === "todo" && "À faire"}
                {t === "inprogress" && "En cours"}
                {t === "done" && "Terminées"}
              </button>
            ))}
          </div>

          {/* LIST */}
          {filtered.map((task, i) => (
            <div key={i} className="border rounded-xl p-4 mb-3">
              <div className="flex justify-between">
                <div>
                  <p className="font-medium">{task.title}</p>
                  <p className="text-sm text-gray-500">{task.desc}</p>
                </div>

                <div className="flex gap-2">
                  <Priority p={task.priority} />
                  <Status s={task.status} />
                </div>
              </div>

              <div className="grid grid-cols-3 mt-4 text-sm">
                <p>
                  <span className="text-gray-400">Assigné :</span>{" "}
                  {task.assigned}
                </p>
                <p>
                  <span className="text-gray-400">Date :</span>{" "}
                  {new Date(task.due).toLocaleDateString()}
                </p>
                <p>
                  <span className="text-gray-400">Catégorie :</span>{" "}
                  {task.category}
                </p>
              </div>

              <div className="mt-4">
                {task.status === "todo" && (
                  <button className="border px-3 py-1 rounded-lg text-sm">
                    Démarrer
                  </button>
                )}
                {task.status === "inprogress" && (
                  <button className="bg-green-500 text-white px-3 py-1 rounded-lg text-sm">
                    Marquer terminé
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

/* PRIORITY */
function Priority({ p }) {
  const styles = {
    high: "bg-red-100 text-red-600",
    medium: "bg-yellow-100 text-yellow-700",
  };

  const labels = {
    high: "Haute",
    medium: "Moyenne",
  };

  return (
    <span className={`px-2 py-1 text-xs rounded ${styles[p]}`}>
      {labels[p]}
    </span>
  );
}

/* STATUS */
function Status({ s }) {
  const styles = {
    inprogress: "bg-blue-100 text-blue-600",
    todo: "bg-gray-200 text-gray-600",
    done: "bg-green-100 text-green-600",
  };

  const labels = {
    inprogress: "En cours",
    todo: "À faire",
    done: "Terminé",
  };

  return (
    <span className={`px-2 py-1 text-xs rounded ${styles[s]}`}>
      {labels[s]}
    </span>
  );
}
