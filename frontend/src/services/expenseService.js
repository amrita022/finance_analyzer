import axios from "axios";
import { API_URL } from "../utils/constants";
import { authService } from "./authService";

const getHeaders = async () => {
  const token = await authService.getToken();
  return { Authorization: `Bearer ${token}` };
};

export const expenseService = {
  getAll: async () => {
    const headers = await getHeaders();
    const res = await axios.get(`${API_URL}/expenses`, { headers });
    return res.data.expenses;
  },

  create: async (expense) => {
    const headers = await getHeaders();
    const res = await axios.post(`${API_URL}/expenses`, expense, { headers });
    return res.data.expense;
  },

  update: async (expenseId, expense) => {
    const headers = await getHeaders();
    const res = await axios.put(`${API_URL}/expenses/${expenseId}`, expense, { headers });
    return res.data;
  },

  delete: async (expenseId) => {
    const headers = await getHeaders();
    const res = await axios.delete(`${API_URL}/expenses/${expenseId}`, { headers });
    return res.data;
  },

  categorize: async (description) => {
    const headers = await getHeaders();
    const res = await axios.post(`${API_URL}/categorize`, { description }, { headers });
    return res.data.category;
  },
};
