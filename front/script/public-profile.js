/* готовые работы чужого профиля */
function renderPublicProfile() {
    const db=readDatabase(),list=document.querySelector('.profile-group[data-status="done"] .works');
    const works=db.works.filter(w=>w.authorId===profileId && w.status==="done");
    list.replaceChildren(...works.map(w=>workCard(w,db)));
    document.querySelector(".profile-likes").textContent="♥ Всего лайков: "+works.reduce((sum,w)=>sum+likeCount(w,db),0);
    document.querySelectorAll('.profile-tabs button[data-filter="progress"],.profile-tabs button[data-filter="archive"]').forEach(tab=>tab.hidden=true);
    updateTabs();
}
window.addEventListener("pageshow",renderPublicProfile);
window.addEventListener("storage",renderPublicProfile);
renderPublicProfile();
