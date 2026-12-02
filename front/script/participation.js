/* функция сохранения когда нажимаешь на кнопку участвовать чтобы отображалось норм в профиел */
function readTasks() {
    const id=currentUser()?.id;
    const records=readDatabase().participation.filter(item=>item.userId===id);
    return {joined:records.filter(r=>r.status==="progress").map(r=>r.taskId),archived:records.filter(r=>r.status==="archive").map(r=>r.taskId)};
}
let taskState=readTasks();

/* участие восстановление и удаление задания */
function changeTask(id, action) {
    const user=requireUser();if (!user) return false;
    try {
        const db=readDatabase();
        db.participation=db.participation.filter(r=>!(r.userId===user.id && r.taskId===id));
        if (action!=="delete") db.participation.push({userId:user.id,taskId:id,status:action==="join" ? "progress" : "archive"});
        saveDatabase(db);taskState=readTasks();render();return true;
    } catch(error) {showNotice(error.message);return false;}
}

/* модалка потдверждения отписки */
const modal = document.createElement("dialog");
modal.className = "unsubscribe-modal";
modal.innerHTML = `
    <p>Точно ли вы хотите отписаться от данной работы?</p>
    <div class="modal-buttons"></div>
`;
document.body.appendChild(modal);

let unsubscribeId = null;

modal.querySelector(".modal-buttons").append(
    button("Да", () => {
        if (unsubscribeId === null) return;

        if (changeTask(unsubscribeId, "archive")) {
            modal.close();
            showNotice("Вы успешно отписались. Задание перенесено в архив");
        }
    }, ""),
    button("Нет", () => modal.close(), "")
);

modal.addEventListener("close", () => unsubscribeId = null);

function askUnsubscribe(id) {
    unsubscribeId = id;
    modal.showModal();
}

/* при возврате кнопкой "Назад"" читаем актуальное участие */
window.addEventListener("pageshow", () => {
    taskState = readTasks();
    render();
});
window.addEventListener("storage",()=>{taskState=readTasks();render();});
