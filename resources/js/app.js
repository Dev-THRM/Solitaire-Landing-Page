import Alpine from "alpinejs";

window.Alpine = Alpine;

Alpine.start();

const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";

for (const link of document.querySelectorAll(
    ".nav-links > li > a:not(.btn-primary)",
)) {
    const linkPath =
        new URL(link.href, window.location.origin).pathname.replace(/\/+$/, "") ||
        "/";
    const isCurrentPage =
        linkPath === currentPath ||
        (linkPath !== "/" && currentPath.startsWith(`${linkPath}/`)) ||
        (linkPath === "/blogs" && currentPath.startsWith("/blog/"));

    if (isCurrentPage) {
        link.parentElement.classList.add("active");
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
    }
}

// Add decorative snowfall to each public page that loads this Vite entry.
const snowContainer = document.createElement("div");
snowContainer.className = "snowfall-overlay";
snowContainer.setAttribute("aria-hidden", "true");

const snowCanvas = document.createElement("canvas");
snowCanvas.className = "snowfall-canvas";
snowContainer.appendChild(snowCanvas);
document.body.appendChild(snowContainer);

const snowfallAmount = {
    desktop: 100,
    mobile: 50,
};
const mobileViewport = window.matchMedia("(max-width: 767px)");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const context = snowCanvas.getContext("2d");

if (!context) {
    throw new Error("Canvas 2D context is unavailable for snowfall.");
}

let viewportWidth = window.innerWidth;
let viewportHeight = window.innerHeight;
let animationFrame;
let previousFrameTime = 0;
let currentMobileViewport = mobileViewport.matches;
const snowflakes = [];

function createSnowflake(startOnScreen = true) {
    const isMobile = mobileViewport.matches;

    return {
        x: Math.random() * viewportWidth,
        y: startOnScreen
            ? Math.random() * viewportHeight
            : -8 - Math.random() * 16,
        radius: isMobile ? 4 + Math.random() * 4 : 3 + Math.random() * 4,
        speed: 20 + Math.random() * 25,
        sway: 8 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.3,
        opacity: isMobile
            ? 0.6 + Math.random() * 0.4
            : 0.5 + Math.random() * 0.45,
    };
}

function drawSnowflake(snowflake) {
    context.save();
    context.translate(snowflake.x, snowflake.y);
    context.rotate(snowflake.rotation);
    context.beginPath();

    for (let arm = 0; arm < 6; arm += 1) {
        context.save();
        context.rotate((arm * Math.PI) / 3);
        context.moveTo(0, 0);
        context.lineTo(0, -snowflake.radius);

        for (const branch of [
            { position: 0.4, length: 0.22 },
            { position: 0.68, length: 0.16 },
        ]) {
            const branchY = -snowflake.radius * branch.position;
            const branchLength = snowflake.radius * branch.length;

            context.moveTo(0, branchY);
            context.lineTo(-branchLength * 0.87, branchY - branchLength * 0.5);
            context.moveTo(0, branchY);
            context.lineTo(branchLength * 0.87, branchY - branchLength * 0.5);
        }

        context.moveTo(0, -snowflake.radius * 0.78);
        context.lineTo(-snowflake.radius * 0.16, -snowflake.radius * 0.96);
        context.moveTo(0, -snowflake.radius * 0.78);
        context.lineTo(snowflake.radius * 0.16, -snowflake.radius * 0.96);
        context.restore();
    }

    context.strokeStyle = `rgba(255, 255, 255, ${snowflake.opacity})`;
    context.lineWidth = Math.max(0.7, snowflake.radius * 0.12);
    context.lineCap = "round";
    context.stroke();
    context.restore();
}

function renderSnowfall(timestamp) {
    const elapsed = previousFrameTime
        ? Math.min((timestamp - previousFrameTime) / 1000, 0.05)
        : 0;
    previousFrameTime = timestamp;
    context.clearRect(0, 0, viewportWidth, viewportHeight);

    for (let index = 0; index < snowflakes.length; index += 1) {
        const snowflake = snowflakes[index];

        snowflake.y += snowflake.speed * elapsed;
        snowflake.x +=
            Math.sin(timestamp * 0.0008 + snowflake.phase) *
            snowflake.sway *
            elapsed;
        snowflake.rotation += snowflake.rotationSpeed * elapsed;

        if (snowflake.y - snowflake.radius > viewportHeight) {
            snowflakes[index] = createSnowflake(false);
        }

        drawSnowflake(snowflakes[index]);
    }

    if (!reducedMotion.matches) {
        animationFrame = window.requestAnimationFrame(renderSnowfall);
    }
}

function updateCanvasSize() {
    const previousWidth = viewportWidth;
    const previousHeight = viewportHeight;
    const bounds = snowContainer.getBoundingClientRect();
    viewportWidth = bounds.width;
    viewportHeight = bounds.height;

    const isMobile = mobileViewport.matches;

    if (isMobile !== currentMobileViewport) {
        snowflakes.length = 0;
        currentMobileViewport = isMobile;
    } else if (previousWidth > 0 && previousHeight > 0) {
        const widthScale = viewportWidth / previousWidth;
        const heightScale = viewportHeight / previousHeight;

        for (const snowflake of snowflakes) {
            snowflake.x *= widthScale;
            snowflake.y *= heightScale;
        }
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    snowCanvas.width = Math.round(viewportWidth * pixelRatio);
    snowCanvas.height = Math.round(viewportHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const density = isMobile ? snowfallAmount.mobile : snowfallAmount.desktop;
    const minimumSnowflakeCount = isMobile ? 20 : 8;
    const targetCount = Math.min(
        250,
        Math.max(
            minimumSnowflakeCount,
            Math.floor(
                (density * viewportWidth * viewportHeight) / (1920 * 1080),
            ),
        ),
    );

    while (snowflakes.length < targetCount) {
        snowflakes.push(createSnowflake());
    }
    snowflakes.length = targetCount;

    if (reducedMotion.matches) {
        renderSnowfall(0);
    }
}

function applyMotionPreference() {
    if (animationFrame !== undefined) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = undefined;
    }

    previousFrameTime = 0;

    if (reducedMotion.matches) {
        renderSnowfall(0);
    } else {
        animationFrame = window.requestAnimationFrame(renderSnowfall);
    }
}

window.addEventListener("resize", updateCanvasSize);
mobileViewport.addEventListener("change", updateCanvasSize);
reducedMotion.addEventListener("change", applyMotionPreference);
if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateCanvasSize);
}
if ("ResizeObserver" in window) {
    new ResizeObserver(updateCanvasSize).observe(snowContainer);
}
updateCanvasSize();
applyMotionPreference();
