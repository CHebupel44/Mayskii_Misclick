/* поля и этапы восстановления пароля */
const contact = document.getElementById("contact");
const password = document.getElementById("new-password");
const repeat = document.getElementById("repeat-password");

const steps = [
    "contact-step",
    "confirmation-step",
    "password-step"
];

const titles = [
    "Восстановление пароля",
    "Подтверждение",
    "Смена пароля"
];

let currentStep = 0;
let recoveryUserId=null;

/* переключение этапов */
function showStep(number) {
    currentStep = number;

    steps.forEach((id, index) => {
        document.getElementById(id).hidden = index !== number;
    });

    document.getElementById("recovery-title").textContent = titles[number];

    document.querySelector(
        "#" + steps[number] + " input, #" + steps[number] + " a"
    )?.focus();
}

/* выбор почты или телефона */
document.querySelectorAll(".auth-tabs button").forEach(button => {
    button.onclick = () => {
        const byPhone = button.dataset.method === "phone";

        contact.type = byPhone ? "tel" : "email";
        contact.autocomplete = byPhone ? "tel" : "email";
        contact.value = "";

        if (byPhone) {
            contact.setAttribute("pattern", "\\+?[0-9 ()\\-]{10,20}");
            contact.title = "Введите номер телефона";
        } else {
            contact.removeAttribute("pattern");
            contact.removeAttribute("title");
        }

        document.getElementById("contact-label").textContent =
            byPhone ? "Телефон" : "Почта:";

        document.querySelectorAll(".auth-tabs button").forEach(tab => {
            const active = tab === button;
            tab.classList.toggle("active", active);
            tab.setAttribute("aria-pressed", active);
        });
    };
});

/* проверка контакта и кода */
document.getElementById("contact-form").onsubmit = event => {
    event.preventDefault();

    document.getElementById("recovery-code-form").reset();
    document.getElementById("recovery-message").textContent = "";

    const value=contact.value.trim().toLowerCase();
    const byPhone=contact.type==="tel";
    const user=readDatabase().users.find(u=>byPhone ? u.phone && u.phone===value.replace(/[^\d+]/g,"") : u.email===value);
    if (!user) {contact.setCustomValidity("Аккаунт не найден.");contact.reportValidity();return;}
    recoveryUserId=user.id;showStep(1);
};

document.getElementById("recovery-code-form").onsubmit = event => {
    event.preventDefault();

    if (document.getElementById("recovery-code").value !== "123456") {
        document.getElementById("recovery-message").textContent =
            "Неверный код. Введите 123456.";
        return;
    }

    showStep(2);
};

/* проверка нового пароля */
function checkPasswords() {
    repeat.setCustomValidity(
        password.value === repeat.value ? "" : "Пароли не совпадают"
    );
}

password.oninput = checkPasswords;
repeat.oninput = checkPasswords;

document.getElementById("new-password-form").onsubmit = async event => {
    event.preventDefault();

    checkPasswords();if (!event.target.reportValidity()) return;
    const submit=event.target.querySelector('[type="submit"]');submit.disabled=true;
    try {
        const salt=crypto.randomUUID(),hash=await passwordHash(password.value,salt),db=readDatabase();
        const user=db.users.find(u=>u.id===recoveryUserId);if(!user) throw Error("Аккаунт не найден.");
        user.salt=salt;user.passwordHash=hash;db.currentUserId=null;saveDatabase(db);location.href="login.html";
    } catch(error) {alert(error.message);} finally {submit.disabled=false;}

};

/* возврат на предыдущий этап */
document.querySelector(".auth-back").onclick = event => {
    if (currentStep > 0) {
        event.preventDefault();
        showStep(currentStep - 1);
    }
};
contact.addEventListener("input",()=>contact.setCustomValidity(""));
