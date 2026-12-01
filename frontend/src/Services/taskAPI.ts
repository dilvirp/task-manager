import type { TaskItem } from '../types/TaskItem';

const API_URL = 'http://localhost:5032/api/tasks';

export async function fetchTasks(): Promise<TaskItem[]> {

    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error('Failed to load tasks!');
    }

    return await response.json();
}


export async function updateTask(task: TaskItem): Promise<TaskItem> {
    const response = await fetch(`${API_URL}/${task.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            title: task.title,
            isCompleted: task.isCompleted
        }),
    });

    if (!response.ok) {
        throw new Error('Failed to update task!');
    }
    return await response.json();
}


export async function createTask(title: string): Promise<TaskItem> {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',

        },
        body: JSON.stringify({ title }),
    });

    if (!response.ok) {
        throw new Error('Failed to create task!');
    }

    return await response.json();
}

export async function deleteTask(id:number) : Promise<void>
{
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });

    if(!response.ok)
    {
        throw new Error('Failed to delete task!');
    }
}



