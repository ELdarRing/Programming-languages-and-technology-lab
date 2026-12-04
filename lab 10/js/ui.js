
import { loadTasks, saveTasks } from "./storage.js";

import {
    setTasks,
    getTasks,
    addTask,
    deleteTask,
    moveTask
} from "./tasks.js";

import { columns } from "./columns.js";

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const descriptionInput = document.getElementById("task-description");
const message = document.getElementById("status-message");

setTasks(loadTasks());

function update() {
    saveTasks(getTasks());
    renderTasks();
}

function renderTasks() {
    columns.forEach(column => {
        const container = document.getElementById(column.id);

        container.replaceChildren();

        const columnTasks = getTasks().filter(
            task => task.status === column.id
        );

        columnTasks.forEach(task => {
            const card = document.createElement("article");
            card.className = "task-card";

            const title = document.createElement("h3");
            title.textContent = task.title;

            const description = document.createElement("p");
            description.textContent = task.description || "Без описания";

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const index = columns.findIndex(
                item => item.id === column.id
            );

            if (index > 0) {
                const previousButton = document.createElement("button");
                previousButton.textContent = "← Назад";

                previousButton.addEventListener("click", () => {
                    moveTask(task.id, columns[index - 1].id);
                    update();
                });

                actions.appendChild(previousButton);
            }

            if (index < columns.length - 1) {
                const nextButton = document.createElement("button");
                nextButton.textContent = "Далее →";

                nextButton.addEventListener("click", () => {
                    moveTask(task.id, columns[index + 1].id);
                    update();
                });

                actions.appendChild(nextButton);
            }

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Удалить";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", () => {
                deleteTask(task.id);
                update();
                message.textContent = "Задача удалена.";
            });

            actions.appendChild(deleteButton);

            card.append(title, description, actions);
            container.appendChild(card);
        });
    });
}

form.addEventListener("submit", event => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!title) {
        message.textContent = "Введите название задачи.";
        return;
    }

    addTask(title, description);

    update();

    form.reset();

    message.textContent = "Задача успешно добавлена!";
});

renderTasks();
