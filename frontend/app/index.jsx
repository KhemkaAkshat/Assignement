import { useFocusEffect, router } from "expo-router";
import { Check, LogOut, Pencil, Plus, Trash2 } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View
} from "react-native";
import { apiRequest } from "../src/api/client";
import { useAuth } from "../src/context/AuthContext";

const TASK_SYNC_INTERVAL_MS = 5000;

export default function TasksScreen() {
  const { loading: authLoading, logout, token, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async ({ showSpinner = true } = {}) => {
    if (!token) return;

    try {
      setError("");
      if (showSpinner) setLoading(true);
      const data = await apiRequest("/tasks", { token });
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    if (!authLoading && !token) {
      router.replace("/login");
    }
  }, [authLoading, token]);

  useFocusEffect(
    useCallback(() => {
      loadTasks({ showSpinner: tasks.length === 0 });
    }, [loadTasks, tasks.length])
  );

  useEffect(() => {
    if (!token) return undefined;

    const syncTimer = setInterval(() => {
      loadTasks({ showSpinner: false });
    }, TASK_SYNC_INTERVAL_MS);

    return () => clearInterval(syncTimer);
  }, [loadTasks, token]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTasks({ showSpinner: false });
  };

  const toggleTask = async (task) => {
    try {
      const data = await apiRequest(`/tasks/${task._id}`, {
        method: "PATCH",
        token,
        body: { completed: !task.completed }
      });
      setTasks((current) =>
        current.map((item) => (item._id === task._id ? data.task : item))
      );
    } catch (err) {
      Alert.alert("Could not update task", err.message);
    }
  };

  const deleteTask = async (task) => {
    try {
      await apiRequest(`/tasks/${task._id}`, {
        method: "DELETE",
        token
      });
      setTasks((current) => current.filter((item) => item._id !== task._id));
    } catch (err) {
      Alert.alert("Could not delete task", err.message);
    }
  };

  const confirmDelete = (task) => {
    Alert.alert("Delete task", "This task will be removed permanently.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteTask(task) }
    ]);
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  if (authLoading || (!token && !authLoading)) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0f766e" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.shell}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name || "there"}</Text>
            <Text style={styles.subtleText}>{tasks.length} task{tasks.length === 1 ? "" : "s"}</Text>
          </View>
          <Pressable
            accessibilityLabel="Logout"
            onPress={handleLogout}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          >
            <LogOut color="#475569" size={18} strokeWidth={1.8} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push("/task-form")}
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        >
          <Plus color="#ffffff" size={18} strokeWidth={2} />
          <Text style={styles.addButtonText}>Add Task</Text>
        </Pressable>

        {error ? (
          <View style={styles.notice}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => loadTasks()}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#0f172a" />
          </View>
        ) : (
          <FlatList
            contentContainerStyle={tasks.length ? styles.list : styles.emptyList}
            data={tasks}
            keyExtractor={(item) => item._id}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor="#0f172a"
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>No tasks yet</Text>
                <Text style={styles.emptyText}>Add your first task to get started.</Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.taskCard}>
                <Pressable onPress={() => toggleTask(item)} style={styles.taskMain}>
                  <View style={[styles.checkbox, item.completed && styles.checkboxDone]}>
                    {item.completed ? (
                      <Check color="#ffffff" size={14} strokeWidth={2.4} />
                    ) : null}
                  </View>
                  <View style={styles.taskTextWrap}>
                    <Text style={[styles.taskTitle, item.completed && styles.completedText]}>
                      {item.title}
                    </Text>
                    {item.description ? (
                      <Text style={styles.taskDescription}>{item.description}</Text>
                    ) : null}
                  </View>
                </Pressable>

                <View style={styles.actions}>
                  <Pressable
                    accessibilityLabel="Edit task"
                    onPress={() =>
                      router.push({
                        pathname: "/task-form",
                        params: {
                          id: item._id,
                          title: item.title,
                          description: item.description || ""
                        }
                      })
                    }
                    style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                  >
                    <Pencil color="#475569" size={16} strokeWidth={1.9} />
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Delete task"
                    onPress={() => confirmDelete(item)}
                    style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                  >
                    <Trash2 color="#991b1b" size={16} strokeWidth={1.9} />
                  </Pressable>
                </View>
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 26,
    backgroundColor: "#f8fafc"
  },
  shell: {
    flex: 1,
    width: "100%",
    maxWidth: 760
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc"
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 22
  },
  greeting: {
    fontSize: 24,
    fontWeight: "600",
    color: "#0f172a"
  },
  subtleText: {
    marginTop: 4,
    color: "#64748b",
    fontSize: 14,
    fontWeight: "400"
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff"
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    marginBottom: 18,
    borderRadius: 8,
    backgroundColor: "#0f172a"
  },
  addButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600"
  },
  pressed: {
    opacity: 0.72
  },
  notice: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fecaca",
    backgroundColor: "#fff7f7"
  },
  errorText: {
    color: "#991b1b",
    fontWeight: "500"
  },
  retryText: {
    marginTop: 8,
    color: "#0f172a",
    fontWeight: "600"
  },
  list: {
    paddingBottom: 34
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center"
  },
  emptyState: {
    alignItems: "center",
    padding: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff"
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#0f172a"
  },
  emptyText: {
    marginTop: 8,
    color: "#64748b",
    textAlign: "center",
    fontWeight: "400"
  },
  taskCard: {
    marginBottom: 10,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff"
  },
  taskMain: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12
  },
  checkbox: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#cbd5e1",
    backgroundColor: "#ffffff"
  },
  checkboxDone: {
    borderColor: "#0f172a",
    backgroundColor: "#0f172a"
  },
  taskTextWrap: {
    flex: 1
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#0f172a"
  },
  completedText: {
    color: "#94a3b8",
    textDecorationLine: "line-through"
  },
  taskDescription: {
    marginTop: 5,
    color: "#64748b",
    lineHeight: 20,
    fontSize: 14
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 14
  },
  actionButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff"
  }
});
