
from flask import Flask, render_template, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
from getpass import getpass
import secrets

app = Flask(__name__)

# Секретный ключ создается отдельно при каждом запуске
app.secret_key = secrets.token_hex(32)

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False  # Для локального HTTP-тестирования
)

# Тестовые пользователи.
# Пароли вводятся при запуске и не хранятся в исходном коде.
users = {}

for username in ("student1", "student2"):
    password = getpass(f"Введите тестовый пароль для {username}: ")

    if not password:
        raise ValueError("Пароль не может быть пустым")

    users[username] = {
        "id": username,
        "password": generate_password_hash(password)
    }

# Учебная база бронирований
bookings = [
    {
        "id": 1,
        "owner": "student1",
        "room": "Аудитория 101",
        "date": "2026-12-10"
    },
    {
        "id": 2,
        "owner": "student2",
        "room": "Аудитория 202",
        "date": "2026-12-11"
    }
]

next_id = 3


# Проверка авторизации
def login_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        if "user_id" not in session:
            return jsonify({
                "error": "Необходимо войти в систему"
            }), 401

        return function(*args, **kwargs)

    return wrapper


# Главная страница
@app.route("/")
def index():
    return render_template("index.html")


# Вход
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        return jsonify({
            "error": "Заполните все поля"
        }), 400

    user = users.get(username)

    if not user or not check_password_hash(
        user["password"], password
    ):
        return jsonify({
            "error": "Неверный логин или пароль"
        }), 401

    session.clear()
    session["user_id"] = user["id"]

    return jsonify({
        "message": "Вход выполнен успешно",
        "username": username
    })


# Выход
@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "message": "Вы вышли из системы"
    })


# Получение собственных бронирований
@app.route("/api/bookings", methods=["GET"])
@login_required
def get_bookings():
    user_id = session["user_id"]

    own_bookings = [
        booking for booking in bookings
        if booking["owner"] == user_id
    ]

    return jsonify(own_bookings)


# Создание бронирования
@app.route("/api/bookings", methods=["POST"])
@login_required
def create_booking():
    global next_id

    data = request.get_json(silent=True) or {}

    room = data.get("room", "").strip()
    date = data.get("date", "").strip()

    if not room or not date:
        return jsonify({
            "error": "Заполните аудиторию и дату"
        }), 400

    booking = {
        "id": next_id,
        "owner": session["user_id"],
        "room": room,
        "date": date
    }

    bookings.append(booking)
    next_id += 1

    return jsonify({
        "message": "Бронирование создано",
        "booking": booking
    }), 201


# Проверка доступа к конкретному бронированию
@app.route("/api/bookings/<int:booking_id>", methods=["GET"])
@login_required
def get_booking(booking_id):
    booking = next(
        (item for item in bookings if item["id"] == booking_id),
        None
    )

    if booking is None:
        return jsonify({
            "error": "Бронирование не найдено"
        }), 404

    # Главная проверка защиты от горизонтального доступа
    if booking["owner"] != session["user_id"]:
        return jsonify({
            "error": "Нет доступа к чужому бронированию"
        }), 403

    return jsonify(booking)


# Удаление бронирования с проверкой владельца
@app.route("/api/bookings/<int:booking_id>", methods=["DELETE"])
@login_required
def delete_booking(booking_id):
    booking = next(
        (item for item in bookings if item["id"] == booking_id),
        None
    )

    if booking is None:
        return jsonify({
            "error": "Бронирование не найдено"
        }), 404

    if booking["owner"] != session["user_id"]:
        return jsonify({
            "error": "Нельзя удалить чужое бронирование"
        }), 403

    bookings.remove(booking)

    return jsonify({
        "message": "Бронирование удалено"
    })


if __name__ == "__main__":
    app.run(debug=True)
