import api from "./api";

// 🔥 récupérer toutes les absences
export const getAbsences = async () => {
  const res = await api.get("/absences");
  return res.data;
};

// 🔥 approuver / rejeter
export const updateAbsenceStatus = async (id, status) => {
  const res = await api.put(`/absences/${id}`, { status });
  return res.data;
};
