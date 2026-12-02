/* вкладки в профиле */
const profileId=new URLSearchParams(location.search).get("id") ||
    (location.pathname.endsWith("user2.html") ? "evpatiy" : location.pathname.endsWith("user3.html") ? "saveliy" : currentUser()?.id || "alexander");
const tabKey=(currentUser()?.id || "guest") + ":" + profileId;
let selectedFilter=readDatabase().profileTabs[tabKey] || "all";
if (!["all","done","progress","archive"].includes(selectedFilter)) selectedFilter="all";
if (currentUser()?.id!==profileId && ["progress","archive"].includes(selectedFilter)) selectedFilter="all";

$$(".profile-tabs button").forEach(tab => {
    tab.onclick = () => {
        selectedFilter = tab.dataset.filter;
        const db=readDatabase();db.profileTabs[tabKey]=selectedFilter;saveDatabase(db);
        updateTabs();
    };
});

function updateTabs() {
    const counts = { done: 0, progress: 0, archive: 0 };

    $$(".profile-group").forEach(group => {
        const status = group.dataset.status;
        counts[status] = group.querySelectorAll(".work, .task").length;

        group.hidden = (currentUser()?.id !== profileId && status !== "done") || (selectedFilter === "all"
            ? status === "archive"
            : status !== selectedFilter);
    });

    counts.all = counts.done + counts.progress;
    selectTabs(".profile-tabs", selectedFilter, "data-filter");

    $$(".profile-tabs button").forEach(tab => {
        const counter = tab.querySelector("span");
        if (counter) counter.textContent = counts[tab.dataset.filter];
    });
}

updateTabs();