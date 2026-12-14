// APHYN LIES - Entry point
(function bootAphynLies() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    window.addEventListener("resize", resize);
    resize();

    if (window.GameInput) window.GameInput.init();
    if (window.TitleScene) window.TitleScene.init();

    function frame(ts) {
        ctx.fillStyle = "#08080a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (window.TitleScene) {
            window.TitleScene.render(ctx, canvas, ts);
        }
        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
})();
