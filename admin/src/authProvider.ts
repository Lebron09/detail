import type { AuthProvider } from "react-admin";

export const authProvider: AuthProvider = {
    login: async ({ username, password }) => {
        const loginValue = String(username ?? "").trim();
        const passwordValue = String(password ?? "").trim();

        // Local offline auth mode (no backend/DB required)
        if (
            (loginValue === "1" && passwordValue === "1") ||
            (loginValue === "admin@technohaos.by" && passwordValue === "admin123")
        ) {
            localStorage.setItem(
                "auth",
                JSON.stringify({
                    access_token: "local-dev-token",
                    user: { id: 1, email: loginValue, role: "ADMIN", name: "Local Admin" },
                })
            );
            return;
        }

        throw new Error("Неверный логин или пароль");
    },
    logout: () => {
        localStorage.removeItem("auth");
        return Promise.resolve();
    },
    checkAuth: () =>
        localStorage.getItem("auth") ? Promise.resolve() : Promise.reject(),
    checkError: (error) => {
        const status = error.status;
        if (status === 401 || status === 403) {
            localStorage.removeItem("auth");
            return Promise.reject();
        }
        return Promise.resolve();
    },
    getPermissions: () => Promise.resolve(),
};
