
import { useState } from "react";
import MenuItem from "./components/MenuItem";

function App() {
    // Список блюд
    const menu = [
        {
            id: 1,
            name: "Пицца Маргарита",
            description: "Сыр, томаты, соус",
            price: 2500
        },
        {
            id: 2,
            name: "Бургер",
            description: "Говядина, сыр, овощи",
            price: 1800
        },
        {
            id: 3,
            name: "Картофель фри",
            description: "Хрустящий картофель",
            price: 900
        },
        {
            id: 4,
            name: "Цезарь",
            description: "Курица, салат, соус",
            price: 2200
        },
        {
            id: 5,
            name: "Кола",
            description: "Газированный напиток",
            price: 500
        }
    ];

    // Состояние выбранных блюд
    const [order, setOrder] = useState([]);

    // Добавление блюда
    function addToOrder(dish) {
        setOrder(prevOrder => {
            const existing = prevOrder.find(
                item => item.id === dish.id
            );

            if (existing) {
                return prevOrder.map(item =>
                    item.id === dish.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [...prevOrder, { ...dish, quantity: 1 }];
        });
    }

    // Изменение количества
    function changeQuantity(id, amount) {
        setOrder(prevOrder =>
            prevOrder
                .map(item =>
                    item.id === id
                        ? { ...item, quantity: item.quantity + amount }
                        : item
                )
                .filter(item => item.quantity > 0)
        );
    }

    // Удаление блюда
    function removeItem(id) {
        setOrder(prevOrder =>
            prevOrder.filter(item => item.id !== id)
        );
    }

    // Общая стоимость
    const total = order.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    return (
        <div className="app">
            <header>
                <h1>Food Order</h1>
                <p>Конструктор заказа</p>
            </header>

            <main className="container">

                <section className="menu">
                    <h2>Наше меню</h2>

                    <div className="menu-list">
                        {menu.map(dish => (
                            <MenuItem
                                key={dish.id}
                                dish={dish}
                                onAdd={addToOrder}
                            />
                        ))}
                    </div>
                </section>

                <section className="order">
                    <h2>Ваш заказ</h2>

                    {order.length === 0 ? (
                        <p className="empty">
                            Вы пока ничего не добавили
                        </p>
                    ) : (
                        order.map(item => (
                            <div className="order-item" key={item.id}>
                                <div>
                                    <h3>{item.name}</h3>
                                    <p>
                                        {item.price.toLocaleString("ru-RU")} ₸ × {item.quantity}
                                    </p>
                                </div>

                                <div className="quantity">
                                    <button
                                        onClick={() => changeQuantity(item.id, -1)}
                                    >
                                        −
                                    </button>

                                    <span>{item.quantity}</span>

                                    <button
                                        onClick={() => changeQuantity(item.id, 1)}
                                    >
                                        +
                                    </button>
                                </div>

                                <button
                                    className="remove"
                                    onClick={() => removeItem(item.id)}
                                >
                                    Удалить
                                </button>
                            </div>
                        ))
                    )}

                    <div className="total">
                        <h3>
                            Итого: {total.toLocaleString("ru-RU")} ₸
                        </h3>
                    </div>

                    <button
                        className="clear"
                        onClick={() => setOrder([])}
                        disabled={order.length === 0}
                    >
                        Очистить заказ
                    </button>

                </section>

            </main>
        </div>
    );
}

export default App;
