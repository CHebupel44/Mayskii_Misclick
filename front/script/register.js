/* поля регистрации и проверка паролей */
const registerForm = document.getElementById("register-form");
const registerPassword = document.getElementById("register-password");
const registerRepeat = document.getElementById("register-repeat");

function checkPasswords() {
    registerRepeat.setCustomValidity(
        registerPassword.value === registerRepeat.value
            ? ""
            : "Пароли не совпадают"
    );
}

registerPassword.oninput = checkPasswords;
registerRepeat.oninput = checkPasswords;

/* отправка формы регистрации */
registerForm.onsubmit = async event => {
    event.preventDefault();
    const message=document.getElementById("register-message");
    const submit=registerForm.querySelector('[type="submit"]');
    const login=document.getElementById("register-login").value.trim().toLowerCase();
    const name=document.getElementById("register-name").value.trim();
    const email=document.getElementById("register-email").value.trim().toLowerCase();
    const phone=document.getElementById("register-phone").value.replace(/[^\d+]/g,"");
    if (!name) {message.textContent="Введите имя.";return;}
    submit.disabled=true;
    try {
        checkPasswords(); if (!registerForm.reportValidity()) return;
        let db=readDatabase();
        if (db.users.some(u=>u.login===login || u.email===email || (phone && u.phone===phone))) throw Error("Логин, почта или телефон уже используются.");
        const salt=crypto.randomUUID();
        const hash=await passwordHash(registerPassword.value,salt);
        db=readDatabase();
        if (db.users.some(u=>u.login===login || u.email===email || (phone && u.phone===phone))) throw Error("Аккаунт уже существует.");
        const id=crypto.randomUUID();
        db.users.push({id,login,name,email,phone,age:Number(document.getElementById("register-age").value),salt,passwordHash:hash});
        db.currentUserId=id;saveDatabase(db);location.href=pageLink("index.html");
    } catch(error) {message.textContent=error.message;}
    finally {submit.disabled=false;}
};

/* другие способы входа */
document.querySelectorAll(".login-methods button").forEach(button => {
    button.onclick = () => {
        document.getElementById("register-message").textContent =
            "Этот способ входа пока не подключён.";
    };
});