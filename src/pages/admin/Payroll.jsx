import AdminLayout from "../../components/layout/AdminLayout";

export default function Payroll() {
  const data = [
    {
      name: "Sarah Johnson",
      dept: "Engineering",
      base: 7916,
      bonus: 500,
      deduction: 1583,
      net: 6833,
      status: "paid",
    },
    {
      name: "Michael Chen",
      dept: "Product",
      base: 8750,
      bonus: 750,
      deduction: 1900,
      net: 7600,
      status: "paid",
    },
    {
      name: "Emily Davis",
      dept: "Marketing",
      base: 9166,
      bonus: 1000,
      deduction: 2033,
      net: 8133,
      status: "processing",
    },
    {
      name: "Lisa Anderson",
      dept: "HR",
      base: 6000,
      bonus: 300,
      deduction: 1260,
      net: 5040,
      status: "pending",
    },
  ];

  return (
    <AdminLayout>
      <div className="p-2 space-y-6">
        {/* HEADER */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold">Gestion de la paie</h1>
            <p className="text-gray-500">
              Gérer les salaires et paiements des employés
            </p>
          </div>

          <div className="flex gap-3">
            <select className="border px-3 py-2 rounded-lg text-sm">
              <option>Mars 2024</option>
            </select>

            <button className="bg-[#1e3a5f] text-white px-4 py-2 rounded-lg">
              Exporter
            </button>
          </div>
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-3 gap-6">
          <Card title="Paie totale" value="$34,433" sub="+3.2% ce mois" />
          <Card title="Employés payés" value="5" sub="Actifs ce mois" />
          <Card title="Salaire moyen" value="$6,887" sub="Par employé" />
        </div>

        {/* GRAPH */}
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="font-semibold mb-1">Répartition par département</h2>
          <p className="text-sm text-gray-400 mb-4">
            Total des salaires par département
          </p>

          {/* FAKE BAR CHART */}
          <div className="flex items-end gap-6 h-64">
            {[
              { name: "Engineering", val: 90 },
              { name: "Sales", val: 70 },
              { name: "Marketing", val: 50 },
              { name: "Product", val: 45 },
              { name: "HR", val: 30 },
              { name: "Finance", val: 40 },
            ].map((b, i) => (
              <div key={i} className="flex flex-col items-center flex-1">
                <div
                  className="w-full bg-[#1e3a5f] rounded-t-lg"
                  style={{ height: `${b.val}%` }}
                />
                <p className="text-xs mt-2 text-gray-500">{b.name}</p>
              </div>
            ))}
          </div>
        </div>

        {/* TABLE */}
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="font-semibold mb-1">Détails de la paie</h2>
          <p className="text-sm text-gray-400 mb-4">
            Détail mensuel des salaires
          </p>

          <table className="w-full text-sm">
            <thead className="text-gray-500 text-left">
              <tr>
                <th>Employé</th>
                <th>Département</th>
                <th>Salaire</th>
                <th>Bonus</th>
                <th>Déductions</th>
                <th>Net</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {data.map((e, i) => (
                <tr key={i} className="border-t">
                  <td>{e.name}</td>
                  <td>{e.dept}</td>
                  <td>${e.base}</td>
                  <td className="text-green-600">+${e.bonus}</td>
                  <td className="text-red-500">-${e.deduction}</td>
                  <td className="font-medium">${e.net}</td>
                  <td>
                    <Status status={e.status} />
                  </td>
                  <td>👁</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

/* CARD */
function Card({ title, value, sub }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm flex justify-between">
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <h2 className="text-2xl font-semibold">{value}</h2>
        <p className="text-xs text-green-500 mt-1">{sub}</p>
      </div>

      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
        $
      </div>
    </div>
  );
}

/* STATUS */
function Status({ status }) {
  const styles = {
    paid: "bg-green-100 text-green-600",
    processing: "bg-blue-100 text-blue-600",
    pending: "bg-yellow-100 text-yellow-700",
  };

  const labels = {
    paid: "Payé",
    processing: "En cours",
    pending: "En attente",
  };

  return (
    <span className={`px-2 py-1 rounded text-xs ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
