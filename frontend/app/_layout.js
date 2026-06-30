import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../src/context/AuthContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#f8fafc" },
          headerShadowVisible: false,
          headerTitleStyle: { color: "#0f172a", fontWeight: "600" },
          contentStyle: { backgroundColor: "#f8fafc" }
        }}
      >
        <Stack.Screen name="index" options={{ title: "My Tasks" }} />
        <Stack.Screen name="login" options={{ title: "Login", headerShown: false }} />
        <Stack.Screen name="register" options={{ title: "Register", headerShown: false }} />
        <Stack.Screen
          name="task-form"
          options={{ title: "Task", presentation: "modal" }}
        />
      </Stack>
    </AuthProvider>
  );
}
