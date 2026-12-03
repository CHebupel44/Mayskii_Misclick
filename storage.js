/* база данных браузера */
const databaseKey = "mayskii-database-v1";
function readDatabase() {
    const saved = localStorage.getItem(databaseKey);
    if (saved) return JSON.parse(saved);
    const users = [
        {id:"alexander", name:"Александр", age:18, public:true},
        {id:"evpatiy", name:"Евпатий", age:20, public:true},
        {id:"saveliy", name:"Савелий", age:19, public:true}
    ];
    const works = [
        {id:"1",authorId:"alexander",title:"Работа 1",image:"work1",views:120,baseLikes:40},
        {id:"2",authorId:"alexander",title:"Работа 2",image:"work2",views:90,baseLikes:35},
        {id:"3",authorId:"evpatiy",title:"Работа 3",image:"work3",views:150,baseLikes:40},
        {id:"4",authorId:"saveliy",title:"Работа 4",image:"work4",views:80,baseLikes:15}
    ].map(work => ({...work,status:"done",description:"Учебный проект по веб-разработке.",words:"Практика HTML, CSS и JavaScript."}));
    const database = {users,works,likes:[],participation:[],ratings:[],currentUserId:null,profileTabs:{}};
    saveDatabase(database);
    return database;
}
function saveDatabase(database) {
    try { localStorage.setItem(databaseKey, JSON.stringify(database)); }
    catch { throw Error("Не удалось сохранить данные. Проверьте доступ к хранилищу браузера."); }
}
function currentUser() {
    const db = readDatabase();
    return db.users.find(user => user.id === db.currentUserId) || null;
}
function requireUser() {
    const user = currentUser();
    if (!user) { alert("Сначала войдите в аккаунт."); location.href = pageLink("login.html"); }
    return user;
}
function likeCount(work, db = readDatabase()) {
    return (work.baseLikes || 0) + db.likes.filter(like => like.workId === work.id).length;
}
function pageLink(name) {
    const inPages = /\/html\/[^/]*$/.test(location.pathname);
    if (name === "index.html") return inPages ? "../../index.html" : "index.html";
    return (inPages ? "" : "front/html/") + name;
}
function profileLink(id) {
    const pages = {alexander:"user1.html", evpatiy:"user2.html", saveliy:"user3.html"};
    return pages[id] ? pageLink(pages[id]) + (id === "alexander" ? "?id=alexander" : "")
        : pageLink("user1.html") + "?id=" + encodeURIComponent(id);
}
function workLink(id) {
    return /^[1-4]$/.test(id) ? pageLink("work" + id + ".html") : pageLink("work.html") + "?id=" + encodeURIComponent(id);
}
/* пароли: соль и PBKDF2 вместо открытого текста */
async function passwordHash(password, salt) {
    if (!globalThis.crypto?.subtle) throw Error("Откройте сайт через localhost (Live Server) или HTTPS.");
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({name:"PBKDF2",salt:encoder.encode(salt),iterations:100000,hash:"SHA-256"}, key, 256);
    return [...new Uint8Array(bits)].map(n => n.toString(16).padStart(2,"0")).join("");
}
/* карточки */
function workCard(work, db = readDatabase()) {
    const card = document.createElement("article");
    card.className = "work";
    card.dataset.workId = work.id;
    card.dataset.authorId = work.authorId;
    const link = document.createElement("a");
    link.href = workLink(work.id);
    const source = document.getElementById('work-media')?.content.querySelector('img[data-image="' + work.image + '"]');
    if (source) { const image = source.cloneNode(); image.alt = work.title; link.append(image); }
    else { const image = document.createElement("div"); image.className="empty-work-image"; image.setAttribute("aria-label","Серая картинка"); link.append(image); }
    const title = document.createElement("h3"); title.textContent=work.title; link.append(title); card.append(link);
    const author = document.createElement("a"); author.href=profileLink(work.authorId); author.textContent=db.users.find(u=>u.id===work.authorId)?.name || "Автор"; card.append(author);
    const info = document.createElement("p"); info.textContent=`Просмотры: ${work.views || 0} · Лайки: ${likeCount(work,db)}`; card.append(info);
    return card;
}

/* аватар текущего пользователя */
function profileAvatar(id) {
    const source = document.getElementById("profile-media")?.content;
    return source?.querySelector('[data-profile="' + id + '"]')?.getAttribute("src")
        || source?.querySelector('[data-profile="guest"]')?.getAttribute("src");
}
function updateAccountAvatar() {
    const user = currentUser();
    document.querySelectorAll(".account").forEach(link => {
        link.href = user ? profileLink(user.id) : pageLink("login.html");
        const image = link.querySelector("img");
        if (image) { image.src = profileAvatar(user?.id); image.alt = user ? user.name : "Войти в аккаунт"; }
    });
}
window.addEventListener("pageshow", updateAccountAvatar);
window.addEventListener("storage", updateAccountAvatar);
