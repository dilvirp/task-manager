import './App.css'
import type { TaskItem } from './types/TaskItem'
import { useEffect, useState } from 'react';
import TaskList from "./components/TaskList";
import TaskForm from "./components/TaskForm";
import { fetchTasks, updateTask } from './Services/taskAPI';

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

  function addTask(title: string) {

    setTasks((currentTasks) => [
      ...currentTasks,
      {
        id: Math.max(0, ...currentTasks.map((task) => task.id)) + 1,
        title: title,
        isCompleted: false
      }
    ])
  }
  return (

    <main>
      <h1>Task Manager</h1>
      <p>Create, Organize, and complete your tasks.</p>

      <TaskForm onAdd={addTask}></TaskForm>

      <TaskList tasks={tasks} onToggle={toggleTask}></TaskList>
    </main>

  )
}
export default App
