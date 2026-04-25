import axios from "axios";
import { API_URL } from "../utils/constants";
import { authService } from "./authService";

const getHeaders = async () => {
  const token = await authService.getToken();
  return { Authorization: `Bearer ${token}` };
};

export const userService = {
  getProfile: async () => {
    const headers = await getHeaders();
    const res = await axios.get(`${API_URL}/user`, { headers });
    return res.data.profile;
  },

  updateProfile: async (profile) => {
    const headers = await getHeaders();
    const res = await axios.put(`${API_URL}/user`, profile, { headers });
    return res.data;
  },
};
