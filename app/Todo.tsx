import { View, ScrollView, Text } from "react-native";
import {
  Appbar,
  TextInput,
  Surface,
  Checkbox,
  List,
  Button,
  Dialog,
  Portal,
} from "react-native-paper";
import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  // edit states
  const [visible, setVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    loadTodo();
  }, []);

  async function loadTodo() {
    const storedTodos = await AsyncStorage.getItem("todos");
    if (storedTodos) {
      setTodos(JSON.parse(storedTodos));
    }
    setLoading(false);
  }

  async function addTodo() {
    if (!input.trim()) return;

    const newTodo: Todo = {
      id: Math.random().toString(),
      title: input,
      completed: false,
    };

    const updatedTodos = [newTodo, ...todos];
    setTodos(updatedTodos);
    setInput("");

    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function deleteTodo(id: string) {
    const updatedTodos = todos.filter((todo) => todo.id !== id);
    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function toggleTodo(id: string) {
    const updatedTodos = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );

    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  function openEdit(todo: Todo) {
    setEditingTodo(todo);
    setEditText(todo.title);
    setVisible(true);
  }

  async function saveEdit() {
    if (!editingTodo) return;

    const updatedTodos = todos.map((todo) =>
      todo.id === editingTodo.id
        ? { ...todo, title: editText }
        : todo
    );

    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));

    setVisible(false);
    setEditingTodo(null);
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.Content title="📝 Todo App" />
      </Appbar.Header>

      <View style={{ padding: 16 }}>
        {/* Add Todo */}
        <Surface style={{ padding: 16, borderRadius: 12, elevation: 4 }}>
          <TextInput
            label="New Todo"
            value={input}
            onChangeText={setInput}
            mode="outlined"
            right={<TextInput.Icon icon="plus" onPress={addTodo} />}
          />
        </Surface>

        {/* Todo List */}
        <ScrollView style={{ marginTop: 16 }}>
          {todos.map((todo) => (
            <Surface
              key={todo.id}
              style={{
                marginBottom: 12,
                borderRadius: 12,
                elevation: 3,
              }}
            >
              <List.Item
                title={() => (
                  <Text
                    style={{
                      textDecorationLine: todo.completed
                        ? "line-through"
                        : "none",
                      fontSize: 16,
                    }}
                  >
                    {todo.title}
                  </Text>
                )}
                left={() => (
                  <Checkbox
                    status={todo.completed ? "checked" : "unchecked"}
                    onPress={() => toggleTodo(todo.id)}
                  />
                )}
                right={() => (
                  <View style={{ flexDirection: "row" }}>
                    <Button onPress={() => openEdit(todo)}>Edit</Button>
                    <Button
                      onPress={() => deleteTodo(todo.id)}
                      textColor="red"
                    >
                      Delete
                    </Button>
                  </View>
                )}
              />
            </Surface>
          ))}
        </ScrollView>
      </View>

      {/* Edit Popup */}
      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Edit Todo</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              value={editText}
              onChangeText={setEditText}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVisible(false)}>Cancel</Button>
            <Button onPress={saveEdit}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}
