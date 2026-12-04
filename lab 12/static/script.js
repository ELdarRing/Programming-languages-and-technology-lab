
const authSection = document.getElementById("auth-section");
const accountSection = document.getElementById("account-section");

const loginForm = document.getElementById("login-form");
const bookingForm = document.getElementById("booking-form");
const accessForm = document.getElementById("access-form");

const message = document.getElementById("message");
const bookingsContainer = document.getElementById("bookings");

const welcome = document.getElementById("welcome");

// Универсальная функция запросов к серверу
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...(options.body ? {
                "Content-Type": "application/json"
            } : {}),
            ...options.headers
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error = new Error(
            data.error || "Ошибка сервера"
        );

        error.status = response.status;
        throw error;
    }

    return data;
}

// Вывод сообщений
function showMessage(text, type = "success") {
    message.textContent = text;
    message.className = `message ${type}`;
}

// Переключение интерфейса
function showAccount(username) {
    authSection.hidden = true;
    accountSection.hidden = false;

    welcome.textContent = `Вы вошли как: ${username}`;
}

function showLogin() {
    authSection.hidden = false;
    accountSection.hidden = true;
    bookingsContainer.replaceChildren();
}

// Вход в систему
loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    try {
        const data = await apiRequest("/api/login", {
            method: "POST",
            body: JSON.stringify({ username, password })
        });

        loginForm.reset();

        showAccount(data.username);
        showMessage(data.message, "success");

        await loadBookings();

    } catch (error) {
        showMessage(error.message, "error");
    }
});

// Загрузка собственных бронирований
async function loadBookings() {
    try {
        const data = await apiRequest("/api/bookings");

        renderBookings(data);

    } catch (error) {
        showMessage(error.message, "error");

        if (error.status === 401) {
            showLogin();
        }
    }
}

// Отображение бронирований
function renderBookings(bookings) {
    bookingsContainer.replaceChildren();

    if (bookings.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "У вас пока нет бронирований.";
        bookingsContainer.appendChild(empty);
        return;
    }

    bookings.forEach(booking => {
        const card = document.createElement("div");
        card.className = "booking-card";

        const room = document.createElement("h4");
        room.textContent = booking.room;

        const date = document.createElement("p");
        date.textContent = `Дата: ${booking.date}`;

        const id = document.createElement("p");
        id.textContent = `ID бронирования: ${booking.id}`;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Удалить бронирование";

        deleteButton.addEventListener("click", async () => {
            try {
                const result = await apiRequest(
                    `/api/bookings/${booking.id}`,
                    { method: "DELETE" }
                );

                showMessage(result.message, "success");
                await loadBookings();

            } catch (error) {
                showMessage(error.message, "error");
            }
        });

        card.append(room, date, id, deleteButton);
        bookingsContainer.appendChild(card);
    });
}

// Создание бронирования
bookingForm.addEventListener("submit", async event => {
    event.preventDefault();

    const room = document.getElementById("room").value.trim();
    const date = document.getElementById("date").value;

    if (!room || !date) {
        showMessage("Заполните все поля.", "error");
        return;
    }

    try {
        const result = await apiRequest("/api/bookings", {
            method: "POST",
            body: JSON.stringify({ room, date })
        });

        bookingForm.reset();

        showMessage(result.message, "success");
        await loadBookings();

    } catch (error) {
        showMessage(error.message, "error");
    }
});

// Проверка доступа к бронированию по ID
accessForm.addEventListener("submit", async event => {
    event.preventDefault();

    const id = document.getElementById("booking-id").value;

    try {
        const booking = await apiRequest(
            `/api/bookings/${id}`
        );

        showMessage(
            `Доступ разрешен: ${booking.room}`,
            "success"
        );

    } catch (error) {
        showMessage(
            `${error.message} (HTTP ${error.status || "?"})`,
            "error"
        );
    }
});

// Выход из системы
document.getElementById("logout-button")
    .addEventListener("click", async () => {
        try {
            const data = await apiRequest("/api/logout", {
                method: "POST"
            });

            showLogin();
            loginForm.reset();

            showMessage(data.message, "success");

        } catch (error) {
            showMessage(error.message, "error");
        }
    });

async function restoreSession() {
    try {
        const user = await apiRequest("/api/me");

        showAccount(user.username);
        await loadBookings();

    } catch (error) {
        showLogin();
    }
}

restoreSession();
