
const STORAGE_KEY = "kanban_tasks";

export function saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export function loadTasks() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return [];

        const tasks = JSON.parse(data);

        return Array.isArray(tasks) ? tasks : [];
    } catch (error) {
        console.error("Ошибка загрузки данных:", error);
        return [];
    }
}
