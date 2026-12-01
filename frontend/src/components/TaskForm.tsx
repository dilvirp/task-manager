import { useState } from 'react';

interface TaskFormProps {
    onAdd: (title: string) => Promise<void>;
}

export default function TaskForm({ onAdd }: TaskFormProps) {
    const [newTitle, setNewTitle] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    return (
        <form onSubmit={async (event) => {
            event.preventDefault();

            const title = newTitle.trim();

            if (title === '' || isSubmitting) {
                return;
            }

            setErrorMessage('');
            setIsSubmitting(true);
            try {
                await onAdd(title);
                setNewTitle('');
            }
            catch (error) {
                console.error('Could not create task', error);
                setErrorMessage('Could not create task. Please try again later.');
            }

            finally {
                setIsSubmitting(false);

            }

        }
        }>
            <label htmlFor='task-title'>Task Title</label>
            <input id="task-title" type='text' value={newTitle} disabled={isSubmitting}
                onChange={(event) => setNewTitle(event.target.value)}></input>
            <p>{newTitle}</p>

            <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Adding...' : 'Add Task'}
            </button>
            {errorMessage && <p role='alert'>{errorMessage}</p>}
        </form >

    )

}

