
import unittest
from cart import calculate_total


class TestCart(unittest.TestCase):

    # Обычный случай
    def test_normal_case(self):
        items = [(100, 2), (50, 3)]
        self.assertEqual(calculate_total(items), 350)

    # Граничный случай: нулевая цена
    def test_zero_price(self):
        items = [(0, 5)]
        self.assertEqual(calculate_total(items), 0)

    # Граничный случай: количество равно 1
    def test_quantity_one(self):
        items = [(150, 1)]
        self.assertEqual(calculate_total(items), 150)

    # Некорректный ввод: отрицательная цена
    def test_negative_price(self):
        with self.assertRaises(ValueError):
            calculate_total([(-100, 2)])

    # Некорректный ввод: нулевое количество
    def test_zero_quantity(self):
        with self.assertRaises(ValueError):
            calculate_total([(100, 0)])

    # Дополнительный сценарий: пустая корзина
    def test_empty_cart(self):
        self.assertEqual(calculate_total([]), 0)

    # Творческое требование: скидка 10%
    def test_discount(self):
        items = [(1000, 2)]
        self.assertEqual(calculate_total(items, 10), 1800)


if __name__ == "__main__":
    unittest.main()
