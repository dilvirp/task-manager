import type { TaskItem } from "../types/TaskItem";
import { useState } from "react";

interface TaskListProps {
  tasks: TaskItem[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => Promise<void>;
  pendingTaskId: number | null;
  onRename: (id: number, newTitle: string) => Promise<boolean>;
}

export default function TaskList({
  tasks,
  onToggle,
  onDelete,
  pendingTaskId,
  onRename,
}: TaskListProps) {
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  function startEditing(task: TaskItem) {
    setEditingTaskId(task.id);
    setDraftTitle(task.title);
  }

  function cancelEditing() {
    setEditingTaskId(null);
    setDraftTitle("");
  }

  async function saveEditing() {
    if (editingTaskId === null || pendingTaskId !== null) {
      return;
    }

    const success = await onRename(editingTaskId, draftTitle);

    if (success) {
      cancelEditing();
    }
  }

  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          {editingTaskId === task.id ? (
            <input
              aria-label="Edit task title"
              value={draftTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              maxLength={100}
            ></input>
          ) : (
            task.title
          )}{" "}
          - {task.isCompleted ? "Completed" : "Pending"}
          <button
            type="button"
            onClick={() => startEditing(task)}
            disabled={pendingTaskId !== null || editingTaskId !== null}
          >
            Edit Task
          </button>
          {editingTaskId === task.id && (
            <>
              <button
                type="button"
                onClick={saveEditing}
                disabled={pendingTaskId !== null || draftTitle.trim() === ""}
              >
                {pendingTaskId === task.id ? "Saving..." : "Save"}
              </button>

              <button
                type="button"
                onClick={cancelEditing}
                disabled={pendingTaskId !== null}
              >
                Cancel
              </button>
            </>
          )}
          <button
            onClick={() => onToggle(task.id)}
            disabled={pendingTaskId !== null || editingTaskId !== null}
          >
            Toggle Completion
          </button>
          <button
            onClick={() => onDelete(task.id)}
            disabled={pendingTaskId !== null || editingTaskId !== null}
          >
            Delete Task
          </button>
        </li>
      ))}
    </ul>
  );
}
