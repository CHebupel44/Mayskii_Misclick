/* хранение состояния входа */
function readAuth() {
    const user = currentUser();
    return {loggedIn:!!user,name:user?.name || "Гость"};
}
function saveAuth(loggedIn, userId) {
    try {
        const db=readDatabase(); db.currentUserId=loggedIn ? userId : null; saveDatabase(db); return true;
    } catch(error) { alert(error.message); return false; }
}
/* профиль и выход в боковой панели */
const sidebarAvatar=document.getElementById("sidebar-avatar");
function updateSidebar() {
    if (!sidebarAvatar) return;
    const user=currentUser(), action=document.getElementById("sidebar-action");
    sidebarAvatar.src=profileAvatar(user?.id) || sidebarAvatar.dataset.guestSrc;
    sidebarAvatar.alt=user ? "Аватар профиля" : "Аватар гостя";
    document.getElementById("sidebar-name").textContent=user?.name || "Гость";
    document.getElementById("sidebar-profile").hidden=!user;
    if (user) document.getElementById("sidebar-profile").href=profileLink(user.id);
    const nav=document.getElementById("sidebar-works"); nav.hidden=!user; nav.replaceChildren();
    if (user) readDatabase().works.filter(w=>w.authorId===user.id && w.status==="done").forEach(work=>{
        const link=document.createElement("a");link.href=workLink(work.id);link.textContent=work.title;nav.append(link);
    });
    action.textContent=user ? "Выйти" : "Зарегистрироваться";
    action.classList.toggle("guest-action",!user);
    action.onclick=event=>{
        if (!currentUser()) return;
        event.preventDefault();saveAuth(false);updateSidebar();
        if (typeof updateMobileAccount === "function") updateMobileAccount();
    };
}
updateSidebar();
window.addEventListener("pageshow",updateSidebar);
window.addEventListener("storage",updateSidebar);
