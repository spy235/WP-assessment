"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginPage = void 0;
const test_1 = require("@playwright/test");
class LoginPage {
    page;
    constructor(page) {
        this.page = page;
    }
    async goto() {
        await this.page.goto("/web/index.php/auth/login");
        await (0, test_1.expect)(this.page.getByRole("heading", { name: "Login" })).toBeVisible();
    }
    async login(username, password) {
        await this.page.getByRole("textbox", { name: "Username" }).fill(username);
        await this.page.getByRole("textbox", { name: "Password" }).fill(password);
        await this.page.getByRole("button", { name: "Login" }).click();
        await (0, test_1.expect)(this.page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
    }
}
exports.LoginPage = LoginPage;
