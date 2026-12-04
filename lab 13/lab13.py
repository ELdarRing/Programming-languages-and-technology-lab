
from collections import deque
import json
import os

FILE_NAME = "tasks.json"

urgent_queue = deque()
normal_queue = deque()

next_id = 1


def save_tasks():
    data = {
        "urgent": list(urgent_queue),
        "normal": list(normal_queue)
    }

    try:
        with open(FILE_NAME, "w", encoding="utf-8") as file:
            json.dump(data, file, ensure_ascii=False, indent=4)

        print("Данные успешно сохранены.")

    except OSError as error:
        print(f"Ошибка сохранения: {error}")


def load_tasks():
    global next_id

    if not os.path.exists(FILE_NAME):
        print("Файл сохранения не найден. Созданы пустые очереди.")
        return

    try:
        with open(FILE_NAME, "r", encoding="utf-8") as file:
            data = json.load(file)

        urgent = data.get("urgent", [])
        normal = data.get("normal", [])

        if not isinstance(urgent, list) or not isinstance(normal, list):
            raise ValueError("Некорректная структура очередей")

        for task in urgent + normal:
            if not isinstance(task, dict):
                raise ValueError("Некорректная задача")

            if not all(key in task for key in ("id", "title", "priority")):
                raise ValueError("В задаче отсутствуют обязательные поля")

            if not isinstance(task["id"], int) or task["id"] <= 0:
                raise ValueError("Некорректный ID задачи")

            if not isinstance(task["title"], str) or not task["title"].strip():
                raise ValueError("Некорректное название задачи")

        if any(task["priority"] != "urgent" for task in urgent):
            raise ValueError("Неверный приоритет в срочной очереди")

        if any(task["priority"] != "normal" for task in normal):
            raise ValueError("Неверный приоритет в обычной очереди")

        ids = [task["id"] for task in urgent + normal]

        if len(ids) != len(set(ids)):
            raise ValueError("Обнаружены повторяющиеся ID")

        urgent_queue.clear()
        urgent_queue.extend(urgent)

        normal_queue.clear()
        normal_queue.extend(normal)

        next_id = max(ids, default=0) + 1

        print("Данные успешно загружены.")

    except (OSError, json.JSONDecodeError, ValueError) as error:
        print(f"Ошибка загрузки данных: {error}")


def add_task():
    global next_id

    title = input("Введите название задачи: ").strip()

    if not title:
        print("Название задачи не может быть пустым.")
        return

    print("1. Срочная")
    print("2. Обычная")

    choice = input("Выберите приоритет: ").strip()

    if choice not in ("1", "2"):
        print("Некорректный выбор.")
        return

    priority = "urgent" if choice == "1" else "normal"

    task = {
        "id": next_id,
        "title": title,
        "priority": priority
    }

    next_id += 1

    if priority == "urgent":
        urgent_queue.append(task)
    else:
        normal_queue.append(task)

    save_tasks()
    print(f"Задача №{task['id']} добавлена.")


def show_tasks():
    if not urgent_queue and not normal_queue:
        print("Очереди пусты.")
        return

    print("\n=== СРОЧНЫЕ ЗАДАЧИ ===")

    if urgent_queue:
        for task in urgent_queue:
            print(f"ID: {task['id']} | {task['title']}")
    else:
        print("Срочных задач нет.")

    print("\n=== ОБЫЧНЫЕ ЗАДАЧИ ===")

    if normal_queue:
        for task in normal_queue:
            print(f"ID: {task['id']} | {task['title']}")
    else:
        print("Обычных задач нет.")


def execute_task():
    if urgent_queue:
        task = urgent_queue.popleft()
    elif normal_queue:
        task = normal_queue.popleft()
    else:
        print("Нет задач для выполнения.")
        return

    print(f"\nВыполнена задача №{task['id']}: {task['title']}")

    save_tasks()


def search_task():
    try:
        task_id = int(input("Введите ID задачи: "))
    except ValueError:
        print("ID должен быть числом.")
        return

    for task in list(urgent_queue) + list(normal_queue):
        if task["id"] == task_id:
            print("\nЗадача найдена:")
            print(f"ID: {task['id']}")
            print(f"Название: {task['title']}")
            print(f"Приоритет: {task['priority']}")
            return

    print("Задача с таким ID не найдена.")


def delete_task():
    try:
        task_id = int(input("Введите ID задачи для удаления: "))
    except ValueError:
        print("ID должен быть числом.")
        return

    for queue in (urgent_queue, normal_queue):
        for task in queue:
            if task["id"] == task_id:
                queue.remove(task)
                print("Задача успешно удалена.")
                save_tasks()
                return

    print("Задача не найдена.")


# 
def show_statistics():
    urgent_count = len(urgent_queue)
    normal_count = len(normal_queue)

    print("\n=== СТАТИСТИКА ===")
    print(f"Срочных задач: {urgent_count}")
    print(f"Обычных задач: {normal_count}")
    print(f"Всего задач: {urgent_count + normal_count}")


# Главное меню
def main():
    load_tasks()

    while True:
        print("\n========== ПЛАНИРОВЩИК ЗАДАЧ ==========")
        print("1. Добавить задачу")
        print("2. Просмотреть очереди")
        print("3. Выполнить следующую задачу")
        print("4. Найти задачу")
        print("5. Удалить задачу")
        print("6. Статистика")
        print("7. Сохранить данные")
        print("0. Выход")

        choice = input("Выберите действие: ").strip()

        if choice == "1":
            add_task()

        elif choice == "2":
            show_tasks()

        elif choice == "3":
            execute_task()

        elif choice == "4":
            search_task()

        elif choice == "5":
            delete_task()

        elif choice == "6":
            show_statistics()

        elif choice == "7":
            save_tasks()

        elif choice == "0":
            save_tasks()
            print("Программа завершена.")
            break

        else:
            print("Некорректный пункт меню.")


if __name__ == "__main__":
    main()
