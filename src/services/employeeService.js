import api from "./api";

export const createEmployee = async (data) => {
  const res = await api.post("/users/employee", data);
  return res.data;
};

export const getEmployees = async () => {
  const res = await api.get("/users/employees");
  return res.data;
};
