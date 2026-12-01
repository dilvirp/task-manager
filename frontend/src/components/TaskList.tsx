import type { TaskItem } from "../types/TaskItem";

interface TaskListProps {
    tasks: TaskItem[],
    onToggle: (id: number) => void,
    onDelete: (id:number) => Promise<void>
}


export default function TaskList({ tasks, onToggle, onDelete }: TaskListProps) {
    return (
        <ul>
            {tasks.map((task) => (
                <li key={task.id}>{task.title} - {task.isCompleted ? "Completed" : "Pending"}
                    <button onClick={() => onToggle(task.id)}>Toggle Completion</button>
                    <button onClick={() => onDelete(task.id)}>Delete Task</button>
                </li>
            ))}
        </ul>
    )
}