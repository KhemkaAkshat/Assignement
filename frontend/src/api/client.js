import Constants from "expo-constants";
import { Platform } from "react-native";

const BACKEND_PORT = "5000";

function getExpoHost() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    Constants.manifest?.debuggerHost;

  if (!hostUri) {
    return null;
  }

  return hostUri.split(":")[0];
}

function getDefaultBaseUrl() {
  if (Platform.OS === "web") {
    return "http://localhost:5000/api";
  }

  const expoHost = getExpoHost();

  if (expoHost) {
    return `http://${expoHost}:${BACKEND_PORT}/api`;
  }

  return "http://localhost:5000/api";
}

function getConfiguredBaseUrl() {
  if (Platform.OS === "web") {
    return (
      process.env.EXPO_PUBLIC_WEB_API_URL ||
      process.env.EXPO_PUBLIC_API_URL ||
      getDefaultBaseUrl()
    );
  }

  return (
    process.env.EXPO_PUBLIC_NATIVE_API_URL ||
    process.env.EXPO_PUBLIC_API_URL ||
    getDefaultBaseUrl()
  );
}

export const API_BASE_URL = getConfiguredBaseUrl();

export async function apiRequest(path, options = {}) {
  const { body, method = "GET", token } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}
