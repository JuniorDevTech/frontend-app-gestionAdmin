import api from "./api";

export const getContracts = async () => {
  const res = await api.get("/users/contracts");
  return res.data;
};

export const createContract = (data) => api.post("/users/contracts", data);

export const updateContract = (id, data) =>
  api.put(`/users/contracts/${id}`, data);

export const deleteContract = (id) => api.delete(`/users/contracts/${id}`);
