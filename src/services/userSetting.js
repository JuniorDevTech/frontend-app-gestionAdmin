import api from "./api";

export const getUsers = async () => {
  const res = await api.get("/users");
  return res.data;
};

export const deleteUser = async (id) => {
  return await api.delete(`/users/${id}`);
};

export const updateUser = async (id, data) => {
  return await api.put(`/users/${id}`, data);
};

export const createUser = async (data) => {
  return await api.post("/users", data);
};
