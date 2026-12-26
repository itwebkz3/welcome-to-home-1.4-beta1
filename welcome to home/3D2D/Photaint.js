const button = document.getElementById("themeToggle");

button.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");

  if (document.body.classList.contains("dark-theme")) {
    localStorage.setItem("theme", "dark");
  } else {
    localStorage.setItem("theme", "light");
  }
});

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-theme");
}

function home() 
{
    window.location.href="../index.html";
}

//Photaint
const canvas = document.getElementById("canvas");
const increaseBtn = document.getElementById("increase");
const decreaseBtn = document.getElementById("decrease");
const sizeEl = document.getElementById("size");
const colorEl = document.getElementById("color");
const clearEl = document.getElementById("clear");

const widthInput = document.getElementById("canvasWidth");
const heightInput = document.getElementById("canvasHeight");
const resizeBtn = document.getElementById("resize");
const downloadBtn = document.getElementById("download");

const toolButtons = {
    brush: document.getElementById("brush"),
    fill: document.getElementById("fill"),
    eraser: document.getElementById("eraser"),
};

const ctx = canvas.getContext("2d", { willReadFrequently: true });

const BG_COLOR = "#ffffff";

let size = 10;
let isPressed = false;
colorEl.value = "#000000";
let color = colorEl.value;
let tool = "brush";
let x = 0;
let y = 0;

/* ---------- фон ---------- */
function fillBackground() {
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}
fillBackground();

/* ---------- инструменты ---------- */
function setTool(name) {
    tool = name;
    for (const key in toolButtons) {
        toolButtons[key].classList.toggle("active", key === name);
    }
    canvas.style.cursor = name === "fill" ? "cell" : "crosshair";
}
for (const key in toolButtons) {
    toolButtons[key].addEventListener("click", () => setTool(key));
}
setTool("brush");

function currentColor() {
    return tool === "eraser" ? BG_COLOR : color;
}

/* ---------- координаты с учётом масштаба ---------- */
function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
}

/* ---------- рисование ---------- */
function drawCircle(x, y) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = currentColor();
    ctx.fill();
}

function drawLine(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = currentColor();
    ctx.lineWidth = size * 2;
    ctx.stroke();
}

/* ---------- заливка (flood fill) ---------- */
function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function floodFill(startX, startY, hex) {
    const w = canvas.width;
    const h = canvas.height;
    startX = Math.floor(startX);
    startY = Math.floor(startY);
    if (startX < 0 || startY < 0 || startX >= w || startY >= h) return;

    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const [fr, fg, fb] = hexToRgb(hex);

    const i0 = (startY * w + startX) * 4;
    const tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2], ta = d[i0 + 3];

    // кликнули по уже такому же цвету — ничего не делаем
    if (tr === fr && tg === fg && tb === fb && ta === 255) return;

    const tolerance = 40; // допуск, чтобы закрашивать и сглаженные края
    const visited = new Uint8Array(w * h);

    function ok(px, py) {
        const p = py * w + px;
        if (visited[p]) return false;
        const i = p * 4;
        return (
            Math.abs(d[i] - tr) <= tolerance &&
            Math.abs(d[i + 1] - tg) <= tolerance &&
            Math.abs(d[i + 2] - tb) <= tolerance &&
            Math.abs(d[i + 3] - ta) <= tolerance
        );
    }

    const stack = [startX, startY];
    while (stack.length) {
        const py = stack.pop();
        let px = stack.pop();

        while (px >= 0 && ok(px, py)) px--;
        px++;

        let up = false;
        let down = false;

        while (px < w && ok(px, py)) {
            const p = py * w + px;
            visited[p] = 1;
            const i = p * 4;
            d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = 255;

            if (py > 0) {
                const m = ok(px, py - 1);
                if (!up && m) stack.push(px, py - 1);
                up = m;
            }
            if (py < h - 1) {
                const m = ok(px, py + 1);
                if (!down && m) stack.push(px, py + 1);
                down = m;
            }
            px++;
        }
    }

    ctx.putImageData(img, 0, 0);
}

/* ---------- события мыши / касаний ---------- */
canvas.addEventListener("pointerdown", (e) => {
    const pos = getPos(e);

    if (tool === "fill") {
        floodFill(pos.x, pos.y, color);
        return;
    }

    isPressed = true;
    canvas.setPointerCapture(e.pointerId);
    x = pos.x;
    y = pos.y;
    drawCircle(x, y); // точка по одиночному клику
});

canvas.addEventListener("pointerup", () => {
    isPressed = false;
});

canvas.addEventListener("pointercancel", () => {
    isPressed = false;
});

canvas.addEventListener("pointermove", (e) => {
    if (!isPressed) return;
    const pos = getPos(e);

    drawCircle(pos.x, pos.y);
    drawLine(x, y, pos.x, pos.y);

    x = pos.x;
    y = pos.y;
});

/* ---------- размер кисти ---------- */
function updateSizeOnScreen() {
    sizeEl.innerText = size;
}

increaseBtn.addEventListener("click", () => {
    size += 5;
    if (size > 70) size = 70;
    updateSizeOnScreen();
});

decreaseBtn.addEventListener("click", () => {
    size -= 5;
    if (size < 5) size = 5;
    updateSizeOnScreen();
});

colorEl.addEventListener("change", (e) => {
    color = e.target.value;
    if (tool === "eraser") setTool("brush");
});

clearEl.addEventListener("click", () => {
    fillBackground();
});

/* ---------- изменение размера холста ---------- */
resizeBtn.addEventListener("click", () => {
    let w = parseInt(widthInput.value, 10);
    let h = parseInt(heightInput.value, 10);
    if (isNaN(w) || isNaN(h)) return;

    w = Math.min(2000, Math.max(50, w));
    h = Math.min(2000, Math.max(50, h));
    widthInput.value = w;
    heightInput.value = h;

    // сохраняем текущий рисунок
    const tmp = document.createElement("canvas");
    tmp.width = canvas.width;
    tmp.height = canvas.height;
    tmp.getContext("2d").drawImage(canvas, 0, 0);

    // при смене размера холст сбрасывается — заливаем фон и возвращаем рисунок
    canvas.width = w;
    canvas.height = h;
    fillBackground();
    ctx.drawImage(tmp, 0, 0);
});

/* ---------- скачивание ---------- */
downloadBtn.addEventListener("click", () => {
    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "drawing.png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }, "image/png");
});
