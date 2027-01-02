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

