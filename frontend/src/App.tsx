import './App.css'
import type { TaskItem } from './types/TaskItem'
import { useEffect, useState } from 'react';
import TaskList from "./components/TaskList";
import TaskForm from "./components/TaskForm";
import { fetchTasks, updateTask, createTask, deleteTask } from './Services/taskAPI';

function App() {

  const [tasks, setTasks] = useState<TaskItem[]>([]);

  useEffect(() => {
    async function loadTasks() {
      try {
        const savedTasks = await fetchTasks();
        setTasks(savedTasks);
      }
      catch (error) {
        console.error(error);
      }
    }

    loadTasks();
  }, []);

  async function toggleTask(id: number) {
    const task = tasks.find((task) => task.id === id);

    if (!task) {
      return;
    }

    const updatedTask = {
      ...task,
      isCompleted: !task.isCompleted
    }

    try {

      const savedTask = await updateTask(updatedTask);
      setTasks((currentTasks) => currentTasks.map((task) => {
        if (task.id === savedTask.id) {
          return savedTask;
        }
        return task;
      }));
    }

    catch (error) {
      console.error(error);
    }
  }

  async function addTask(title: string): Promise<void> {
    const savedtask = await createTask(title);

    setTasks((currentTasks) => [
      ...currentTasks,
      savedtask
    ]);
  }

  async function handleDeleteTask(id: number) {
    try {
      await deleteTask(id);
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
    }
    catch (error) {
      console.error('Failed to delete task!', error);
    }
  }

  return (

    <main>
      <h1>Task Manager</h1>
      <p>Create, Organize, and complete your tasks.</p>

      <TaskForm onAdd={addTask}></TaskForm>

      <TaskList tasks={tasks} onToggle={toggleTask} onDelete={handleDeleteTask}></TaskList>
    </main>

  )
}
export default App
