/* формы входа и подтверждения */
const loginForm = document.getElementById("login-form");
const codeForm = document.getElementById("code-form");
const codeInputs = [...document.querySelectorAll(".code-inputs input")];

let loginMethod = "password";
let phoneUserId = null;

/* переключение формы и ввода кода */
function showCodeStep(show) {
    document.getElementById("login-step").hidden = show;
    codeForm.hidden = !show;

    document.getElementById("auth-title").textContent =
        show ? "Подтверждение" : "Авторизация";

    /* ввод и проверка кода */
    codeInputs.forEach(input => {
        input.disabled = !show;
    });

    if (show) codeInputs[0].focus();
}

/* выбор входа по паролю или телефону */
document.querySelectorAll(".auth-tabs button").forEach(button => {
    button.onclick = () => {
        loginMethod = button.dataset.method;
        const byPhone = loginMethod === "phone";

        document.getElementById("password-fields").hidden = byPhone;
        document.getElementById("phone-fields").hidden = !byPhone;

        document.querySelectorAll("#password-fields input").forEach(input => {
            input.disabled = byPhone;
        });

        document.getElementById("phone").disabled = !byPhone;
        document.getElementById("login-submit").textContent =
            byPhone ? "Далее" : "Войти";

        document.getElementById("login-message").textContent = "";

        document.querySelectorAll(".auth-tabs button").forEach(tab => {
            const active = tab === button;
            tab.classList.toggle("active", active);
            tab.setAttribute("aria-pressed", active);
        });
    };
});

/* вход и переход на главную */
function finishLogin(id) {
    if (saveAuth(true, id)) location.href=pageLink("index.html");
}

loginForm.onsubmit = async event => {
    event.preventDefault();
    const message=document.getElementById("login-message");
    const submit=document.getElementById("login-submit");submit.disabled=true;
    try {
        const db=readDatabase();
        if (loginMethod === "phone") {
            const phone=document.getElementById("phone").value.replace(/[^\d+]/g,"");
            const user=db.users.find(u=>u.phone && u.phone===phone);
            if (!user) throw Error("Аккаунт с таким телефоном не найден.");
            phoneUserId=user.id;codeForm.reset();
            document.getElementById("code-message").textContent="";showCodeStep(true);
        } else {
            const login=document.getElementById("login").value.trim().toLowerCase();
            const user=db.users.find(u=>u.login===login);
            if (!user?.passwordHash || await passwordHash(document.getElementById("password").value,user.salt)!==user.passwordHash) throw Error("Неверный логин или пароль.");
            finishLogin(user.id);
        }
    } catch(error) {message.textContent=error.message;}
    finally {submit.disabled=false;}
};

codeInputs.forEach((input, index) => {
    input.oninput = () => {
        input.value = input.value.replace(/\D/g, "");

        if (input.value) {
            codeInputs[index + 1]?.focus();
        }
    };

    input.onkeydown = event => {
        if (event.key === "Backspace" && !input.value) {
            codeInputs[index - 1]?.focus();
        }
    };
});

codeForm.onsubmit = event => {
    event.preventDefault();

    const code = codeInputs.map(input => input.value).join("");

    if (code === "123456") {
        if (phoneUserId) finishLogin(phoneUserId);
    } else {
        document.getElementById("code-message").textContent =
            "(код 123456)";
    }
};

document.getElementById("resend-code").onclick = () => {
    document.getElementById("code-message").textContent =
        "(код 123456)";
};

/* другие способы входа */
document.querySelectorAll(".login-methods button")
    .forEach(button => {
        button.onclick = () => {
            document.getElementById("login-message").textContent =
                "Эта функция пока не подключена.";
        };
    });

/* возврат к форме входа */
document.querySelector(".auth-back").onclick = event => {
    if (!codeForm.hidden) {
        event.preventDefault();
        showCodeStep(false);
    }
};