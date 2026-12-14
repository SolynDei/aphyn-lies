window.GameInput = {
    keys: {},
    init() {
        window.addEventListener("keydown", (e) => { this.keys[e.code] = true; });
        window.addEventListener("keyup", (e) => { this.keys[e.code] = false; });
    }
};
