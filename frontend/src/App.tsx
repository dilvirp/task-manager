import "./App.css";
import type { TaskItem } from "./types/TaskItem";
import { useEffect, useState } from "react";
import TaskList from "./components/TaskList";
import TaskForm from "./components/TaskForm";
import {
  fetchTasks,
  updateTask,
  createTask,
  deleteTask,
} from "./Services/taskAPI";

function App() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingTaskId, setPendingTaskId] = useState<number | null>(null);

  useEffect(() => {
    async function loadTasks() {
      try {
        const savedTasks = await fetchTasks();
        setTasks(savedTasks);
      } catch (error) {
        console.error(error);
        setLoadError("Failed to load tasks. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    loadTasks();
  }, []);

  async function toggleTask(id: number) {
    const task = tasks.find((task) => task.id === id);

    if (!task) {
      return;
    }

    if (pendingTaskId !== null) {
      return;
    }

    const updatedTask = {
      ...task,
      isCompleted: !task.isCompleted,
    };

    setPendingTaskId(id);
    try {
      const savedTask = await updateTask(updatedTask);
      setTasks((currentTasks) =>
        currentTasks.map((task) => {
          if (task.id === savedTask.id) {
            return savedTask;
          }
          return task;
        }),
      );
    } catch (error) {
      console.error(error);
      setActionError("Failed to update task. Please try again.");
    } finally {
      setPendingTaskId(null);
    }
  }

  async function addTask(title: string): Promise<void> {
    const savedtask = await createTask(title);

    setTasks((currentTasks) => [...currentTasks, savedtask]);
  }

  async function handleDeleteTask(id: number) {
    if (pendingTaskId !== null) {
      return;
    }

    setActionError("");
    setPendingTaskId(id);
    try {
      await deleteTask(id);
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
    } catch (error) {
      console.error("Failed to delete task!", error);
      setActionError("Failed to delete task. Please try again.");
    } finally {
      setPendingTaskId(null);
    }
  }

  async function handleRenameTask(
    id: number,
    newTitle: string,
  ): Promise<boolean> {
    if (pendingTaskId !== null) {
      return false;
    }

    const task = tasks.find((task) => task.id === id);
    const title = newTitle.trim();

    if (!task || title === "" || title.length > 100) {
      return false;
    }

    setActionError("");
    setPendingTaskId(id);

    try {
      const savedTask = await updateTask({ ...task, title });
      setTasks((currentTasks) =>
        currentTasks.map((task) => {
          if (task.id === savedTask.id) {
            return savedTask;
          }
          return task;
        }),
      );
      return true;
    } catch (error) {
      console.log("Failed to rename task!", error);
      setActionError("Failed to rename task. Please try again.");
      return false;
    } finally {
      setPendingTaskId(null);
    }
  }

  return (
    <main className="app-container">
      <h1>Task Manager</h1>
      <p>Create, Organize, and complete your tasks.</p>

      <TaskForm onAdd={addTask}></TaskForm>

      {actionError && <p role="alert"> {actionError} </p>}
      {isLoading ? (
        <p role="status"> Loading tasks...</p>
      ) : loadError ? (
        <p role="alert"> {loadError} </p>
      ) : tasks.length === 0 ? (
        <p role="status"> No tasks found. Add a task to get started!</p>
      ) : (
        <TaskList
          tasks={tasks}
          onToggle={toggleTask}
          onDelete={handleDeleteTask}
          pendingTaskId={pendingTaskId}
          onRename={handleRenameTask}
        ></TaskList>
      )}
    </main>
  );
}
export default App;
