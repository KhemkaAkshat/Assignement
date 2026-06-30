import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { apiRequest } from "../src/api/client";
import { useAuth } from "../src/context/AuthContext";

export default function TaskFormScreen() {
  const params = useLocalSearchParams();
  const { token } = useAuth();
  const isEditing = Boolean(params.id);
  const [title, setTitle] = useState(params.title || "");
  const [description, setDescription] = useState(params.description || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    setError("");

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    try {
      setSubmitting(true);
      await apiRequest(isEditing ? `/tasks/${params.id}` : "/tasks", {
        method: isEditing ? "PATCH" : "POST",
        token,
        body: {
          title: title.trim(),
          description: description.trim()
        }
      });
      router.back();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.screen}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <Text style={styles.title}>{isEditing ? "Edit task" : "New task"}</Text>

          <Text style={styles.label}>Title</Text>
          <TextInput
            autoFocus
            onChangeText={setTitle}
            placeholder="What needs to be done?"
            placeholderTextColor="#94a3b8"
            style={styles.input}
            value={title}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            multiline
            onChangeText={setDescription}
            placeholder="Add details"
            placeholderTextColor="#94a3b8"
            style={[styles.input, styles.textArea]}
            textAlignVertical="top"
            value={description}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            disabled={submitting}
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveButton,
              (pressed || submitting) && styles.pressed
            ]}
          >
            {submitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.saveButtonText}>{isEditing ? "Save changes" : "Create task"}</Text>
            )}
          </Pressable>

          <Pressable onPress={() => router.back()} style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f8fafc"
  },
  content: {
    flexGrow: 1,
    padding: 20
  },
  form: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    padding: 22,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff"
  },
  title: {
    marginBottom: 24,
    fontSize: 24,
    fontWeight: "600",
    color: "#0f172a"
  },
  label: {
    marginBottom: 8,
    color: "#334155",
    fontWeight: "500"
  },
  input: {
    minHeight: 48,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontSize: 16
  },
  textArea: {
    minHeight: 130
  },
  error: {
    marginBottom: 12,
    color: "#b91c1c",
    fontWeight: "500"
  },
  saveButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: 8,
    backgroundColor: "#0f172a"
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600"
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    marginTop: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff"
  },
  cancelButtonText: {
    color: "#475569",
    fontSize: 16,
    fontWeight: "500"
  },
  pressed: {
    opacity: 0.85
  }
});
