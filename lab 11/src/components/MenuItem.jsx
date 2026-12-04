
function MenuItem({ dish, onAdd }) {
    return (
        <div className="menu-item">
            <div className="dish-info">
                <h3>{dish.name}</h3>
                <p>{dish.description}</p>
                <strong>{dish.price.toLocaleString("ru-RU")} ₸</strong>
            </div>

            <button onClick={() => onAdd(dish)}>
                Добавить
            </button>
        </div>
    );
}

export default MenuItem;
