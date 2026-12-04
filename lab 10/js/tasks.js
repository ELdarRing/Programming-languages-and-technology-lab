
import { changeStatus } from "./columns.js";

let tasks = [];

export function setTasks(data) {
    tasks = data;
}

export function getTasks() {
    return tasks;
}

export function addTask(title, description) {
    const task = {
        id: Date.now().toString() + Math.random(),
        title,
        description,
        status: "todo"
    };

    tasks.push(task);

    return task;
}

export function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
}

export function moveTask(id, newStatus) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return changeStatus(task, newStatus);
        }

        return task;
    });
}
