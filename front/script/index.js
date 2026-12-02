/* слайдер */
let slideIndex = 0;

function showSlide(number) {
    const slides = document.getElementById("slides");
    const count = slides.children.length;

    slideIndex = (number % count + count) % count;
    slides.style.transform = `translateX(-${slideIndex * 100}%)`;

    document.querySelectorAll(".dots button").forEach((tab, i) => {
        tab.classList.toggle("active", i === slideIndex);
    });
}

function changeSlide(step) {
    showSlide(slideIndex + step);
}

/* мобильное меню профиля */
const avatarButton = document.getElementById("avatar-button");
const profileMenu = document.getElementById("profile-menu");
const mobileAction = document.getElementById("mobile-account-action");

function updateMobileAccount() {
    const auth = readAuth();

    document.getElementById("mobile-avatar").src =
        document.getElementById("sidebar-avatar").src;

    document.getElementById("mobile-profile").hidden = !auth.loggedIn;

    mobileAction.textContent =
        auth.loggedIn ? "Выйти" : "Зарегистрироваться";

    mobileAction.classList.toggle("guest-action", !auth.loggedIn);

    if (!auth.loggedIn) {
        document.getElementById("work-filter").value = "all";
    }

    filterWorks();
}

avatarButton.onclick = () => {
    updateMobileAccount();
    profileMenu.showModal();
};

document.getElementById("close-profile-menu").onclick = () => {
    profileMenu.close();
};

profileMenu.addEventListener("click", event => {
    if (event.target !== profileMenu) return;

    const box = profileMenu.getBoundingClientRect();

    if (
        event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom
    ) {
        profileMenu.close();
    }
});

mobileAction.onclick = event => {
    if (!readAuth().loggedIn) return;

    event.preventDefault();

    document.getElementById("sidebar-action").click();
    updateMobileAccount();
    profileMenu.close();
};

document.getElementById("large-text").onchange = event => {
    document.body.classList.toggle("large-text", event.target.checked);
};

/* поиск, фильтр и сортировка работ */
const works = document.getElementById("main-works");
function filterWorks() {
    const query = document.getElementById("work-search")
        .value.trim().toLowerCase();

    const filter = document.getElementById("work-filter").value;
    const loggedIn = readAuth().loggedIn;
    const db=readDatabase(),viewer=currentUser();
    const workCards=db.works.filter(w=>w.status==="done").map(w=>workCard(w,db));
    const cards=[...workCards];
    const workLikes=card=>likeCount(db.works.find(w=>w.id===card.dataset.workId),db);
    if (filter === "popular") cards.sort((a, b) => workLikes(b) - workLikes(a));
    works.replaceChildren(...cards);
    let visible = 0;

    workCards.forEach(card => {
        const mine = loggedIn && card.dataset.authorId === viewer.id;
        const matchesText = card.textContent.toLowerCase().includes(query);

        const matchesFilter =
            filter === "all" ||
            filter === "popular" ||
            (filter === "mine" && mine) ||
            (filter === "others" && !mine);

        card.hidden = !(matchesText && matchesFilter);
        if (!card.hidden) visible++;
    });

    document.getElementById("no-works").hidden = visible > 0;
}

document.getElementById("work-search").oninput = filterWorks;
document.getElementById("work-filter").onchange = filterWorks;

window.addEventListener("pageshow", updateMobileAccount);

/* сброс мобильных фильтров при расширении экрана */
window.matchMedia("(max-width: 700px)").addEventListener("change", event => {
    if (!event.matches) {
        profileMenu.close();
        document.getElementById("work-search").value = "";
        document.getElementById("work-filter").value = "all";
        filterWorks();
    }
});

updateMobileAccount();
window.addEventListener("storage",updateMobileAccount);
