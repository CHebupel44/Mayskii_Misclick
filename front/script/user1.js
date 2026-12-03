/* иарточка задания в профиле */
function taskCard(task, archived) {
    const card=document.createElement("article");card.className="task";
/* здесь используются только тексты из массива tasks */
    card.innerHTML=`<span class="tag">${archived ? "В архиве" : "В процессе"}</span><a href="task.html?id=${task.id}"><h3>${task.title}</h3></a><p class="employer">Работодатель: ${task.employer}</p><div class="actions"></div>`;
    const actions=card.querySelector(".actions");
    if (archived) actions.append(button("Восстановить",()=>changeTask(task.id,"join")),button("Удалить",()=>changeTask(task.id,"delete")));
    else actions.append(button("Отписаться",()=>askUnsubscribe(task.id)));
    return card;
}
/* готовые работы перемещаем сами карточки без копирования */
const readyWorks=document.getElementById("ready-works");
const archiveSection=$('.profile-group[data-status="archive"]');
const completedArchive=document.createElement("div");completedArchive.className="works";archiveSection.append(completedArchive);
function setupWork(card,work) {
    const actions=document.createElement("div");actions.className="actions";
    function moveWork(status) {
        const db=readDatabase(),saved=db.works.find(w=>w.id===work.id && w.authorId===currentUser()?.id);
        if (!saved) return;
        saved.status=status;saveDatabase(db);render();showNotice(status==="archive" ? "Работа добавлена в архив" : "Работа возвращена в готовые");
    }
    if (work.status==="archive") actions.append(button("Восстановить",()=>moveWork("done")),button("Удалить",()=>{
        const db=readDatabase();if (work.authorId!==currentUser()?.id) return;
        db.works=db.works.filter(w=>w.id!==work.id);db.likes=db.likes.filter(l=>l.workId!==work.id);db.ratings=db.ratings.filter(r=>r.workId!==work.id);
        saveDatabase(db);render();showNotice("Работа удалена");
    }));
    else actions.append(button("В архив",()=>moveWork("archive")));
    card.append(actions);
}
/* добавление пустой работы */
const editor=document.getElementById("work-editor");
const draftKey="work-draft:" + profileId;
const draftFields=["new-work-title","new-work-description","new-work-words"];
if (performance.getEntriesByType("navigation")[0]?.type==="reload") sessionStorage.removeItem(draftKey);
function loadDraft() {
    let draft={};try {draft=JSON.parse(sessionStorage.getItem(draftKey)) || {};} catch {}
    draftFields.forEach(id=>document.getElementById(id).value=draft[id] || "");
}
draftFields.forEach(id=>document.getElementById(id).oninput=()=>{
    const draft=Object.fromEntries(draftFields.map(id=>[id,document.getElementById(id).value]));
    sessionStorage.setItem(draftKey,JSON.stringify(draft));
});
$("#add-work").onclick=()=>{if (currentUser()?.id!==profileId) return;loadDraft();editor.showModal();};
$("#cancel-work").onclick=()=>editor.close();
$("#create-work-form").onsubmit=event=>{
    event.preventDefault();const user=currentUser();if (user?.id!==profileId) return;
    const title=$("#new-work-title").value.trim(),description=$("#new-work-description").value.trim();
    if (!title || !description) {$("#work-editor-message").textContent="Введите название и описание.";return;}
    try {
        const db=readDatabase();db.works.push({id:crypto.randomUUID(),authorId:user.id,title,description,words:$("#new-work-words").value.trim(),status:"done",views:0,baseLikes:0,image:null});
        saveDatabase(db);sessionStorage.removeItem(draftKey);event.target.reset();editor.close();selectedFilter="done";
        db.profileTabs[tabKey]="done";saveDatabase(db);render();showNotice("Работа сохранена");
    } catch(error) {$("#work-editor-message").textContent=error.message;}
};
/* обновление страницы и профиля */
function render() {
    const db=readDatabase(),user=db.users.find(u=>u.id===profileId),own=currentUser()?.id===profileId;
    if (profileId === "evpatiy" || profileId === "saveliy") {
        location.replace(profileLink(profileId));
        return;
    }
    document.body.classList.toggle("other-profile",!own);
    if (!own) editor.close();
    if (!user) {document.querySelector(".profile-header").textContent="Пользователь не найден.";return;}
    if (!user.public) {
        document.title=user.name;
        document.querySelector(".profile-details h1").textContent=user.name;
        document.querySelector(".profile-details > p").textContent=`Возраст: ${user.age} лет`;
        const photo=document.querySelector(".profile-photo");
        photo.src=profileAvatar(user.id);photo.alt=user.name;
        document.querySelector(".profile-description").textContent=
            document.getElementById("new-profile-description").content.textContent.trim();
    }
    const myWorks=db.works.filter(w=>w.authorId===profileId);
    document.querySelector(".profile-likes").textContent="♥ Всего лайков: " + myWorks.reduce((sum,w)=>sum+likeCount(w,db),0);
    readyWorks.replaceChildren();completedArchive.replaceChildren();
    myWorks.filter(w=>w.status==="done" || own).forEach(work=>{
        const card=workCard(work,db);if(own) setupWork(card,work);
        (work.status==="archive" ? completedArchive : readyWorks).append(card);
    });
    taskState=readTasks();
    [["in-progress",taskState.joined,false],["archived-tasks",taskState.archived,true]].forEach(([id,list,archived])=>{
        document.getElementById(id).replaceChildren(...(own ? tasks.filter(t=>list.includes(t.id)).map(t=>taskCard(t,archived)) : []));
    });
    document.querySelectorAll('.profile-tabs button[data-filter="progress"],.profile-tabs button[data-filter="archive"]').forEach(tab=>tab.hidden=!own);
    $("#empty-progress").hidden=!!$("#in-progress").children.length;
    $("#empty-archive").hidden=!!archiveSection.querySelector(".work,.task");updateTabs();
}
render();
