import type { TaskItem } from "../types/TaskItem";

interface TaskListProps {
    tasks: TaskItem[],
    onToggle: (id: number) => void,
    onDelete: (id: number) => Promise<void>,
    pendingTaskId: number | null
}


export default function TaskList({ tasks, onToggle, onDelete, pendingTaskId }: TaskListProps) {
    return (
        <ul>
            {tasks.map((task) => (
                <li key={task.id}>{task.title} - {task.isCompleted ? "Completed" : "Pending"}
                    <button onClick={() => onToggle(task.id)} disabled={pendingTaskId === task.id}>
                        Toggle Completion
                    </button>
                    <button onClick={() => onDelete(task.id)} disabled={pendingTaskId === task.id}>
                        Delete Task
                    </button>
                </li>
            ))}
        </ul>
    )
}