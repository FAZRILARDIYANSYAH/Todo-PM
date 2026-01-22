import { View, ScrollView, Text, StyleSheet } from "react-native";
import {
  Appbar,
  TextInput,
  Surface,
  Checkbox,
  List,
  IconButton,
  Dialog,
  Portal,
  Button,
  Provider as PaperProvider,
  MD3LightTheme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

const PRIMARY = "#1E88E5";

/* 🔥 FORCE LIGHT THEME */
const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: PRIMARY,
    background: "#FFFFFF",
    surface: "#FFFFFF",
    outline: "#E3F2FD",
    onSurface: "#263238",
  },
};

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [visible, setVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    loadTodos();
  }, []);

  async function loadTodos() {
    const data = await AsyncStorage.getItem("todos");
    if (data) setTodos(JSON.parse(data));
  }

  async function saveTodos(data: Todo[]) {
    setTodos(data);
    await AsyncStorage.setItem("todos", JSON.stringify(data));
  }

  function addTodo() {
    if (!input.trim()) return;

    saveTodos([
      { id: Date.now().toString(), title: input, completed: false },
      ...todos,
    ]);
    setInput("");
  }

  function toggleTodo(id: string) {
    saveTodos(
      todos.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  }

  function deleteTodo(id: string) {
    saveTodos(todos.filter((t) => t.id !== id));
  }

  function openEdit(todo: Todo) {
    setEditingTodo(todo);
    setEditText(todo.title);
    setVisible(true);
  }

  function saveEdit() {
    if (!editingTodo) return;
    saveTodos(
      todos.map((t) =>
        t.id === editingTodo.id ? { ...t, title: editText } : t
      )
    );
    setVisible(false);
  }

  return (
    <PaperProvider theme={theme}>
      <SafeAreaView style={styles.container}>
        <Appbar.Header style={{ backgroundColor: PRIMARY }}>
          <Appbar.Content title="Todo App" />
        </Appbar.Header>

        <View style={styles.content}>
          {/* INPUT */}
          <Surface style={styles.inputCard}>
            <TextInput
              label="Tambah todo..."
              value={input}
              onChangeText={setInput}
              mode="outlined"
              style={styles.whiteInput}
              outlineColor={PRIMARY}
              activeOutlineColor={PRIMARY}
              textColor="#263238"
              right={
                <TextInput.Icon
                  icon="plus-circle"
                  color={PRIMARY}
                  onPress={addTodo}
                />
              }
            />
          </Surface>

          {/* LIST */}
          <ScrollView showsVerticalScrollIndicator={false}>
            {todos.map((todo) => (
              <Surface key={todo.id} style={styles.todoCard}>
                <List.Item
                  style={{ backgroundColor: "#FFFFFF" }}
                  title={todo.title}
                  titleStyle={[
                    styles.todoText,
                    todo.completed && styles.todoDone,
                  ]}
                  left={() => (
                    <Checkbox
                      status={todo.completed ? "checked" : "unchecked"}
                      color={PRIMARY}
                      onPress={() => toggleTodo(todo.id)}
                    />
                  )}
                  right={() => (
                    <View style={styles.actions}>
                      <IconButton
                        icon="pencil"
                        iconColor={PRIMARY}
                        onPress={() => openEdit(todo)}
                      />
                      <IconButton
                        icon="delete"
                        iconColor="#E53935"
                        onPress={() => deleteTodo(todo.id)}
                      />
                    </View>
                  )}
                />
              </Surface>
            ))}
          </ScrollView>
        </View>

        {/* EDIT DIALOG */}
        <Portal>
          <Dialog
            visible={visible}
            onDismiss={() => setVisible(false)}
            style={{ backgroundColor: "#FFFFFF" }}
          >
            <Dialog.Title>Edit Todo</Dialog.Title>
            <Dialog.Content>
              <TextInput
                mode="outlined"
                value={editText}
                onChangeText={setEditText}
                style={styles.whiteInput}
                activeOutlineColor={PRIMARY}
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setVisible(false)}>Batal</Button>
              <Button textColor={PRIMARY} onPress={saveEdit}>
                Simpan
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 16 },
  inputCard: {
    padding: 16,
    borderRadius: 14,
    elevation: 2,
    marginBottom: 16,
    backgroundColor: "#FFFFFF",
  },
  whiteInput: {
    backgroundColor: "#FFFFFF",
  },
  todoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E3F2FD",
    elevation: 1,
  },
  todoText: {
    fontSize: 16,
    color: "#263238",
  },
  todoDone: {
    textDecorationLine: "line-through",
    color: "#90A4AE",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
});
