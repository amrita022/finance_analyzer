import axios from "axios";
import { API_URL } from "../utils/constants";
import { authService } from "./authService";

const getHeaders = async () => {
  const token = await authService.getToken();
  return { Authorization: `Bearer ${token}` };
};

export const budgetService = {
  getAll: async () => {
    const headers = await getHeaders();
    const res = await axios.get(`${API_URL}/budget`, { headers });
    return res.data.budgets;
  },

  set: async (budget) => {
    const headers = await getHeaders();
    const res = await axios.post(`${API_URL}/budget`, budget, { headers });
    return res.data;
  },
};
