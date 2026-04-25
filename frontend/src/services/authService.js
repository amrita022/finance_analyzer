import { Amplify } from "aws-amplify";
import {
  signIn,
  signUp,
  signOut,
  confirmSignUp,
  getCurrentUser,
  fetchAuthSession,
} from "aws-amplify/auth";

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: "ap-south-1_wJr733o4n",
      userPoolClientId: "4arbgs1cmr4lbkn1a0lmfbml05",
    },
  },
});

const formatPhone = (phone) => {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length === 12) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  if (phone.startsWith("+")) return phone;
  return `+91${digits}`;
};

export const authService = {
  signUp: async (username, password, email, phone) => {
    const cleanUsername = username.replace(/\s+/g, "_").toLowerCase();
    return await signUp({
      username: cleanUsername,
      password,
      options: {
        userAttributes: {
          email,
          phone_number: formatPhone(phone),
        },
      },
    });
  },

  confirmSignUp: async (username, code) => {
    const cleanUsername = username.replace(/\s+/g, "_").toLowerCase();
    return await confirmSignUp({
      username: cleanUsername,
      confirmationCode: code,
    });
  },

  signIn: async (username, password) => {
    const cleanUsername = username.replace(/\s+/g, "_").toLowerCase();
    return await signIn({ username: cleanUsername, password });
  },

  signOut: async () => {
    return await signOut();
  },

  getCurrentUser: async () => {
    return await getCurrentUser();
  },

  getToken: async () => {
    const session = await fetchAuthSession();
    return session.tokens?.accessToken?.toString();
  },
};
