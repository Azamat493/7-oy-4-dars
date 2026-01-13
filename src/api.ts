import axios from "axios";

const API_URL = "https://691aa27e2d8d7855756f8c58.mockapi.io/todo";

// MUHIM: 'export' so'zi bo'lishi shart!
export interface Todo {
  id: string;
  title: string;
  isCompleted: boolean;
  createdAt: number;
  updatedAt: number | null;
}

export const getTodos = async (): Promise<Todo[]> => {
  const res = await axios.get(API_URL);
  return res.data.sort((a: Todo, b: Todo) => b.createdAt - a.createdAt);
};

export const addTodo = async (title: string): Promise<Todo> => {
  const newTodo = {
    title,
    isCompleted: false,
    createdAt: Date.now(),
    updatedAt: null,
  };
  const res = await axios.post(API_URL, newTodo);
  return res.data;
};

export const deleteTodo = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};

export const toggleTodoStatus = async (todo: Todo): Promise<Todo> => {
  const res = await axios.put(`${API_URL}/${todo.id}`, {
    ...todo,
    isCompleted: !todo.isCompleted,
  });
  return res.data;
};

export const updateTodoTitle = async (id: string, newTitle: string): Promise<Todo> => {
  const res = await axios.put(`${API_URL}/${id}`, {
    title: newTitle,
    updatedAt: Date.now(),
  });
  return res.data;
};