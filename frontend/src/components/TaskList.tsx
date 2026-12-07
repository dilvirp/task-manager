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
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className="task-row">
          <div className="task-details">
            {editingTaskId === task.id ? (
              <input
                autoFocus
                aria-label="Edit task title"
                value={draftTitle}
                onChange={(event) => setDraftTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    saveEditing();
                  }

                  if (event.key === "Escape") {
                    cancelEditing();
                  }
                }}
                maxLength={100}
                disabled={pendingTaskId !== null}
              ></input>
            ) : (
              task.title
            )}{" "}
            <span
              className={`task-status ${
                task.isCompleted ? "status-completed" : "status-pending"
              }`}
            >
              {task.isCompleted ? "Completed" : "Pending"}
            </span>
          </div>

          <div className="task-actions">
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
          </div>
        </li>
      ))}
    </ul>
  );
}
