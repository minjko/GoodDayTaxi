const ADMIN_ROLES = ["ADMIN", "MASTER_ADMIN"];

document.getElementById("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const res = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
      })
    });
    const json = await res.json().catch(() => null);

    if (!res.ok || !json?.success) {
      alert(json?.message || "로그인 실패");
      return;
    }
    if (!ADMIN_ROLES.includes(json.data.role)) {
      alert("관리자 계정으로만 이용할 수 있습니다.");
      return;
    }

    for (const key of ["accessToken", "refreshToken", "userUuid", "role", "email"]) {
      localStorage.setItem(key, json.data[key]);
    }
    location.href = "/admin/dashboard/index.html";
  } catch {
    alert("서버에 연결하지 못했습니다.");
  }
});
