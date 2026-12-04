
import math


def calculate_total(items, discount_percent=0):
    """
    Рассчитывает стоимость товаров с учетом скидки.

    items — список кортежей (цена, количество).
    discount_percent — размер скидки в процентах.
    """

    if not isinstance(discount_percent, (int, float)) or isinstance(discount_percent, bool):
        raise ValueError("Скидка должна быть числом")

    if not math.isfinite(discount_percent) or not 0 <= discount_percent <= 100:
        raise ValueError("Скидка должна быть от 0 до 100%")

    total = 0

    for item in items:
        if not isinstance(item, (tuple, list)) or len(item) != 2:
            raise ValueError("Товар должен содержать цену и количество")

        price, quantity = item

        if isinstance(price, bool) or not isinstance(price, (int, float)):
            raise ValueError("Цена должна быть числом")

        if not math.isfinite(price) or price < 0:
            raise ValueError("Цена не может быть отрицательной")

        if isinstance(quantity, bool) or not isinstance(quantity, int):
            raise ValueError("Количество должно быть целым числом")

        if quantity <= 0:
            raise ValueError("Количество должно быть положительным")

        total += price * quantity

    total = total * (1 - discount_percent / 100)

    return round(total, 2)
