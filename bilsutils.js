// Import the utility functios from the official GitHub repository using the following:
// import * as bilsutils from 'https://cdn.jsdelivr.net/gh/inputoutputgames/bilsutils/bilsutils.js';

export function makeWindow({ title = "Window", width = 280, height = 210, x = 100, y = 100 } = {}) {

    // WRAPPER (the real window)
    const wrapper = document.createElement("div");
    wrapper.style.position = "absolute";
    wrapper.style.left = x + "px";
    wrapper.style.top = y + "px";
    wrapper.style.width = width + "px";
    wrapper.style.height = height + "px";
    wrapper.style.boxSizing = "border-box";

    // WINDOW CONTENT (not positioned!)
    const el = document.createElement("div");
    el.style.display = "flex";
    el.style.flexDirection = "column";
    el.style.width = "100%";
    el.style.height = "100%";
    el.style.background = "#2b2b2b";
    el.style.border = "2px solid #2b2b2b";
    el.style.color = "white";
    el.style.boxSizing = "border-box";

    // Title bar
    const titleBar = document.createElement("div");
    titleBar.style.userSelect = "none";
    titleBar.style.display = "grid";
    titleBar.style.gridTemplateColumns = "auto 1fr auto";
    titleBar.style.alignItems = "center";
    titleBar.style.backgroundColor = "#3a3a3a";

    const titleText = document.createElement("div");
    titleText.textContent = title;
    titleText.style.padding = "0 6px";
    titleText.style.whiteSpace = "nowrap";

    const closeBtn = document.createElement("div");
    closeBtn.textContent = "×";
    closeBtn.style.padding = "0 6px";

    makeClosable(closeBtn, "click", () => true, wrapper);

    titleBar.append(titleText, document.createElement("div"), closeBtn);
    el.append(titleBar);

    // Content
    const content = document.createElement("div");
    content.style.flex = "1";
    content.style.background = "#252525";
    content.style.padding = "8px";
    el.append(content);

    wrapper.appendChild(el);
    document.body.appendChild(wrapper);

    // Now attach behaviors to WRAPPER
    makeDraggable(wrapper, titleBar);
    makeResizable(wrapper);

    const titleWidth = titleText.getBoundingClientRect().width;
    const closeWidth = closeBtn.getBoundingClientRect().width;
    const padding = 12;
    wrapper.style.minWidth = (titleWidth + closeWidth + padding) + "px";

    return wrapper;
}

export function makeDraggable(wrapper, titleBar) {
    wrapper._isDragging = false;

    let offsetX, offsetY;

    titleBar.addEventListener("mousedown", (e) => {
        wrapper._isDragging = true;

        const rect = wrapper.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;

        e.preventDefault();
    });

    window.addEventListener("mousemove", (e) => {
        if (!wrapper._isDragging) return;

        wrapper.style.left = (e.clientX - offsetX) + "px";
        wrapper.style.top = (e.clientY - offsetY) + "px";
    });

    window.addEventListener("mouseup", () => {
        wrapper._isDragging = false;
    });
}

export function makeResizable(wrapper) {
    const MIN_W = parseFloat(getComputedStyle(wrapper).minWidth) || 50;
    const MIN_H = 50;

    const handles = {
        left: addHandle(wrapper, "left", "ew-resize"),
        right: addHandle(wrapper, "right", "ew-resize"),
        top: addHandle(wrapper, "top", "ns-resize"),
        bottom: addHandle(wrapper, "bottom", "ns-resize"),
        tl: addHandle(wrapper, "tl", "nwse-resize"),
        tr: addHandle(wrapper, "tr", "nesw-resize"),
        bl: addHandle(wrapper, "bl", "nesw-resize"),
        br: addHandle(wrapper, "br", "nwse-resize"),
    };

    let startX, startY, startW, startH, startLeft, startTop;
    let active = null;

    Object.entries(handles).forEach(([pos, h]) => {
        h.addEventListener("mousedown", (e) => {
            active = pos;

            const rect = wrapper.getBoundingClientRect();
            startX = e.clientX;
            startY = e.clientY;
            startW = rect.width;
            startH = rect.height;
            startLeft = rect.left;
            startTop = rect.top;

            e.preventDefault();
        });
    });

    window.addEventListener("mousemove", (e) => {
        if (!active) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let newW = startW;
        let newH = startH;
        let newLeft = startLeft;
        let newTop = startTop;

        const isLeft = active === "left" || active === "tl" || active === "bl";
        const isRight = active === "right" || active === "tr" || active === "br";
        const isTop = active === "top" || active === "tl" || active === "tr";
        const isBottom = active === "bottom" || active === "bl" || active === "br";

        if (isLeft) {
            newW = Math.max(MIN_W, startW - dx);
            newLeft = startLeft + (startW - newW);
        }
        if (isRight) {
            newW = Math.max(MIN_W, startW + dx);
        }
        if (isTop) {
            newH = Math.max(MIN_H, startH - dy);
            newTop = startTop + (startH - newH);
        }
        if (isBottom) {
            newH = Math.max(MIN_H, startH + dy);
        }

        wrapper.style.left = newLeft + "px";
        wrapper.style.top = newTop + "px";
        wrapper.style.width = newW + "px";
        wrapper.style.height = newH + "px";
    });

    window.addEventListener("mouseup", () => {
        active = null;
    });
}


export function makeClosable(triggerEl, eventName, shouldClose, targetEl = triggerEl) {
    triggerEl.tabIndex = 0;

    triggerEl.addEventListener('click', () => triggerEl.focus());

    triggerEl.addEventListener(eventName, (e) => {
        if (shouldClose(e)) {
            targetEl.remove();
        }
    });
}

function addHandle(wrapper, pos, cursor) {
    const h = document.createElement("div");
    h.style.position = "absolute";
    h.style.cursor = cursor;
    h.style.zIndex = "9999";

    const size = 8;

    if (pos === "left") {
        h.style.left = "0";
        h.style.top = size + "px";
        h.style.bottom = size + "px";
        h.style.width = size + "px";
    }
    if (pos === "right") {
        h.style.right = "0";
        h.style.top = size + "px";
        h.style.bottom = size + "px";
        h.style.width = size + "px";
    }
    if (pos === "top") {
        h.style.top = "0";
        h.style.left = size + "px";
        h.style.right = size + "px";
        h.style.height = size + "px";
    }
    if (pos === "bottom") {
        h.style.bottom = "0";
        h.style.left = size + "px";
        h.style.right = size + "px";
        h.style.height = size + "px";
    }

    if (pos === "tl") {
        h.style.top = "0";
        h.style.left = "0";
        h.style.width = size + "px";
        h.style.height = size + "px";
    }

    if (pos === "tr") {
        h.style.top = "0";
        h.style.right = "0";
        h.style.width = size + "px";
        h.style.height = size + "px";
    }

    if (pos === "bl") {
        h.style.bottom = "0";
        h.style.left = "0";
        h.style.width = size + "px";
        h.style.height = size + "px";
    }

    if (pos === "br") {
        h.style.bottom = "0";
        h.style.right = "0";
        h.style.width = size + "px";
        h.style.height = size + "px";
    }


    wrapper.appendChild(h);
    return h;
}