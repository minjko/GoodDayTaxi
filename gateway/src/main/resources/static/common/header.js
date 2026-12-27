/* ==================================================
 * 공통 유틸
 * ================================================== */
function getToken() {
    return localStorage.getItem("accessToken");
}
function getRole() {
    return localStorage.getItem("role");
}
function getEmail() {
    return localStorage.getItem("email");
}
function getDisplayName() {
    const email = getEmail();
    return email ? email.split("@")[0] : "사용자";
}
function logout() {
    localStorage.clear();
    location.href = "/admin/index.html";
}

/* ==================================================
 * Header Init
 * ================================================== */
document.addEventListener("DOMContentLoaded", async () => {
    // ❗ header 태그 자체가 아니라 전용 컨테이너 사용
    const headerContainer = document.getElementById("header-container");
    if (!headerContainer) return;

    const res = await fetch("/common/header.html");
    headerContainer.innerHTML = await res.text();

    // 사용자명
    const userNameEl = document.getElementById("user-name");
    if (userNameEl) {
        userNameEl.textContent = `${getDisplayName()}님`;
    }

    // 서브 타이틀
    const subEl = document.getElementById("brand-sub");
    if (subEl) {
        subEl.textContent =
            getRole() === "ADMIN" ? "관리자" :
                        getRole() === "MASTER_ADMIN" ? "최고 관리자" : "서비스";
    }
});
