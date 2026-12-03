/* звездочки и сердечко */
const workId=new URLSearchParams(location.search).get("id") || location.pathname.match(/work([1-4])\.html$/)?.[1];
function rate(value) {
    const user=requireUser();if (!user || !readDatabase().works.some(w=>w.id===workId)) return;
    const db=readDatabase();db.ratings=db.ratings.filter(r=>!(r.userId===user.id && r.workId===workId));
    db.ratings.push({userId:user.id,workId,value});saveDatabase(db);renderWork();
}
/* сердечко и счётчик лайков */
function toggleLike() {
    const user=requireUser();if (!user) return;
    const db=readDatabase();if (!db.works.some(w=>w.id===workId)) return;
    const liked=db.likes.some(l=>l.userId===user.id && l.workId===workId);
    db.likes=db.likes.filter(l=>!(l.userId===user.id && l.workId===workId));
    if (!liked) db.likes.push({userId:user.id,workId});saveDatabase(db);renderWork();
}
function renderWork() {
    const db=readDatabase(),work=db.works.find(w=>w.id===workId),user=currentUser();
    const main=document.querySelector(".work-page");
    if (!work || (work.status==="archive" && work.authorId!==user?.id)) {main.textContent="Работа не найдена или находится в архиве.";return;}
    const staticPage = location.pathname.match(/work([1-4])\.html$/)?.[1] === workId;
    if (!staticPage) { document.title=work.title;main.querySelector("h1").textContent=work.title; }
    const author=main.querySelector(":scope > a");if (!staticPage) author.textContent=db.users.find(u=>u.id===work.authorId)?.name || "Автор";author.href=profileLink(work.authorId);
    const image=main.querySelector(".work-image"),source=document.getElementById("work-media").content.querySelector('[data-image="'+work.image+'"]');
    if (!staticPage) { image.hidden=!source;if(source){image.src=source.getAttribute("src");image.alt=work.title;} }
    const paragraphs=main.querySelectorAll(":scope > h2 + p");if (!staticPage) { paragraphs[0].textContent=work.description;paragraphs[1].textContent=work.words || "Автор пока не добавил комментарий."; }
    const like=main.querySelector(".like"),liked=db.likes.some(l=>l.userId===user?.id && l.workId===workId);
    like.classList.toggle("liked",liked);like.setAttribute("aria-pressed",liked);like.querySelector(".heart").textContent=liked ? "♥" : "♡";like.querySelector(".like-count").textContent=likeCount(work,db);
    const value=db.ratings.find(r=>r.userId===user?.id && r.workId===workId)?.value || 0;
    document.querySelectorAll(".rating button").forEach((star,i)=>star.classList.toggle("active",i<value));
    document.getElementById("rating-text").textContent=value ? `Ваша оценка: ${value} из 5` : "Выберите от 1 до 5 звёзд";
}
window.addEventListener("pageshow",renderWork);
window.addEventListener("storage",renderWork);
renderWork();
