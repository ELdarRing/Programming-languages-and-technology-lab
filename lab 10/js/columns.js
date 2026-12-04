
export const columns = [
    {
        id: "todo",
        title: "К выполнению"
    },
    {
        id: "inprogress",
        title: "В процессе"
    },
    {
        id: "done",
        title: "Выполнено"
    }
];

export function changeStatus(task, newStatus) {
    const validStatus = columns.some(
        column => column.id === newStatus
    );

    if (!validStatus) {
        throw new Error("Некорректный статус задачи");
    }

    return {
        ...task,
        status: newStatus
    };
}
