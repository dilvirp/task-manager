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

type TaskFilter = "all" | "pending" | "completed";

function App() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingTaskId, setPendingTaskId] = useState<number | null>(null);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");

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
  const filteredTask = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    if (!matchesSearch) {
      return false;
    }
    if (filter === "pending") {
      return !task.isCompleted;
    }

    if (filter === "completed") {
      return task.isCompleted;
    }

    return true;
  });

  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.isCompleted).length;
  const pendingCount = tasks.filter((task) => !task.isCompleted).length;
  return (
    <main className="app-container">
      <h1>Task Manager</h1>
      <p>Create, Organize, and complete your tasks.</p>

      <TaskForm onAdd={addTask}></TaskForm>

      <div className="task-search">
        <label htmlFor="task-search">Search Task</label>
        <input
          id="task-search"
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        ></input>
      </div>

      <div className="task-filters" role="group" aria-label="filter tasks">
        <button
          type="button"
          onClick={() => setFilter("all")}
          aria-pressed={filter === "all"}
        >
          All ({totalCount})
        </button>

        <button
          type="button"
          onClick={() => setFilter("pending")}
          aria-pressed={filter === "pending"}
        >
          Pending ({pendingCount})
        </button>

        <button
          type="button"
          onClick={() => setFilter("completed")}
          aria-pressed={filter === "completed"}
        >
          Completed ({completedCount})
        </button>
      </div>
      {actionError && <p role="alert"> {actionError} </p>}
      {isLoading ? (
        <p role="status"> Loading tasks...</p>
      ) : loadError ? (
        <p role="alert"> {loadError} </p>
      ) : tasks.length === 0 ? (
        <p role="status"> No tasks found. Add a task to get started!</p>
      ) : filteredTask.length === 0 ? (
        <p>
          {" "}
          {searchTerm.trim() !== ""
            ? "No task match your search and selected filter."
            : `No  ${filter} tasks to show`}
        </p>
      ) : (
        <TaskList
          key={`${filter}:${searchTerm}`}
          tasks={filteredTask}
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
