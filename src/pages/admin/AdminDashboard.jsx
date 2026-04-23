import { useState, useEffect } from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import { Users, Calendar, Clock, DollarSign } from "lucide-react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import api from "../../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/users/dashboard");
        setStats(res.data);
        setChartData(res.data.chartData || []);
        setDepartments(res.data.departmentStats || []);
        setActivities(res.data.recentActivities || []);
      } catch (error) {
        console.error(error);
      }
    };

    fetchStats();
  }, []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }
  return (
    <AdminLayout>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="text-gray-500 mb-6">
        Bienvenue ! Voici un aperçu de vos ressources humaines.
      </p>

      {/* CARDS */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <Card
          title="Employés"
          value={stats?.totalEmployees || 0}
          sub="Total"
          icon={<Users size={18} />}
          color="bg-indigo-100 text-indigo-600"
        />

        <Card
          title="Absences du jour"
          value={stats?.absencesToday || 0}
          sub="Aujourd’hui"
          icon={<Calendar size={18} />}
          color="bg-orange-100 text-orange-600"
        />

        <Card
          title="Demandes"
          value={stats?.pendingRequests || 0}
          sub="En attente"
          icon={<Clock size={18} />}
          color="bg-yellow-100 text-yellow-600"
        />

        <Card
          title="Masse salariale"
          value={`${stats?.totalSalary || 0} €`}
          sub="Total"
          icon={<DollarSign size={18} />}
          color="bg-green-100 text-green-600"
        />
      </div>

      {/* CHARTS + DEPARTEMENT */}
      <div className="grid grid-cols-3 gap-6">
        {/* Chart 1 */}
        <div className="bg-white p-6 rounded-2xl shadow-sm col-span-2">
          <h2 className="mb-4 font-medium text-gray-700">
            Évolution mensuelle
          </h2>

          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />

              <Line
                type="monotone"
                dataKey="employees"
                stroke="#6366f1"
                strokeWidth={2}
              />

              <Line
                type="monotone"
                dataKey="absences"
                stroke="#f59e0b"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Répartition département */}
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="mb-4 font-medium text-gray-700">
            Répartition par département
          </h2>

          <div className="space-y-4">
            {departments.map((dept, index) => (
              <Dept
                key={index}
                label={dept.label}
                value={dept.value}
                color={getColor(index)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ACTIVITÉS */}
      <div className="mt-6 bg-white p-6 rounded-2xl shadow-sm">
        <h2 className="mb-4 font-medium text-gray-700">Activités récentes</h2>

        <div className="space-y-4">
          {activities.map((act, index) => (
            <Activity
              key={index}
              text={act.text}
              time={formatTime(act.time)}
              status={act.status}
            />
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

/* CARD */
function Card({ title, value, sub, icon, color }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm mb-1">{title}</p>
        <h2 className="text-2xl font-semibold text-gray-800">{value}</h2>
        <p className="text-green-500 text-sm">{sub}</p>
      </div>

      <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
    </div>
  );
}

/* DEPT */
function Dept({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="text-gray-500">{value}%</span>
      </div>

      <div className="w-full bg-gray-100 h-2 rounded-full">
        <div
          className={`h-2 rounded-full ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

/* ACTIVITY */
function Activity({ text, time, status }) {
  const statusStyle =
    status === "validé"
      ? "bg-green-100 text-green-600"
      : "bg-yellow-100 text-yellow-600";

  return (
    <div className="flex items-center justify-between">
      {/* LEFT */}
      <div className="flex items-start gap-3">
        <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full mt-2" />

        <div>
          <p className="text-sm text-gray-700">{text}</p>
          <p className="text-xs text-gray-400">{time}</p>
        </div>
      </div>

      {/* STATUS */}
      <span className={`text-xs px-2 py-1 rounded-full ${statusStyle}`}>
        {status}
      </span>
    </div>
  );
}

const getColor = (index) => {
  const colors = [
    "bg-indigo-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-purple-500",
    "bg-orange-500",
  ];

  return colors[index % colors.length];
};

const formatTime = (date) => {
  const diff = (new Date() - new Date(date)) / 1000;

  if (diff < 60) return "À l’instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)} h`;
  if (diff < 172800) return "Hier";

  return new Date(date).toLocaleDateString();
};
