let articles = JSON.parse(localStorage.getItem("movedArticles")) || [];
const container = document.getElementById("container");

if (container) articles.forEach((articleHTML) => {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = articleHTML;

  // кнопка "Удалить": берём существующую или добавляем свою
  let removeBtn = wrapper.querySelector(".removeBtn");
  if (!removeBtn) {
    removeBtn = document.createElement("button");
    removeBtn.className = "removeBtn";
    removeBtn.type = "button";
    removeBtn.textContent = "Удалить";
    wrapper.appendChild(removeBtn);
  }

  removeBtn.addEventListener("click", () => {
    // ищем статью по содержимому, а не по номеру: номера сдвигаются после удаления
    const i = articles.indexOf(articleHTML);
    if (i !== -1) articles.splice(i, 1);
    localStorage.setItem("movedArticles", JSON.stringify(articles));
    wrapper.remove();
  });

  container.appendChild(wrapper);
});

// Очистка «кеша»: удаляет все перенесённые статьи (тема сайта остаётся)
function clearMoved() {
  localStorage.removeItem("movedArticles");
  articles = [];
  if (container) container.innerHTML = "";
}

let clearBtn = document.getElementById("clearAll");
if (!clearBtn && container) {
  clearBtn = document.createElement("button");
  clearBtn.id = "clearAll";
  clearBtn.type = "button";
  clearBtn.textContent = "Очистить всё";
  container.parentNode.insertBefore(clearBtn, container);
}
if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    if (confirm("Удалить все перенесённые статьи?")) clearMoved();
  });
}

function home() {
  window.location.href = "index.html";
}

const button = document.getElementById("themeToggle");

if (button) {
  button.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");

    if (document.body.classList.contains("dark-theme")) {
      localStorage.setItem("theme", "dark");
    } else {
      localStorage.setItem("theme", "light");
    }
  });
}

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-theme");
}

const gobackBtn = document.querySelector(".go-back");
if (gobackBtn) gobackBtn.addEventListener("click", goback);

window.addEventListener("scroll", trackScroll);

function trackScroll() {
  if (!gobackBtn) return;
  const offset = window.pageYOffset;
  const coords = document.documentElement.clientHeight;
  if (offset > coords) {
    gobackBtn.classList.add("go-back--show");
  } else {
    gobackBtn.classList.remove("go-back--show");
  }
}

function goback() {
  if (window.pageYOffset > 0) {
    window.scroll(0, -75);
    setTimeout(goback, 0);
  }
}

document.addEventListener("click", async function (event) {
  const button = event.target.closest(".copyBtn");
  if (!button) return;

  const targetId = button.dataset.target;
  const element = document.getElementById(targetId);

  if (!element) {
    console.error("Текст не найден:", targetId);
    return;
  }

  const text = element.innerText.trim();

  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();

    const success = document.execCommand("copy");
    textarea.remove();

    if (!success) {
      alert("Не удалось скопировать текст");
      return;
    }
  }

  button.textContent = "✓";

  setTimeout(() => {
    button.textContent = "C";
  }, 1500);
});


/* ================= Слайдер картинок ================= */
// Внутри функции, чтобы имена не конфликтовали с другими скриптами на странице.
// Если на странице нет блока слайдера, он создаётся сам вместе со стилями.
(function () {
  let slider = document.getElementById("slider");

  if (!slider) {
    const style = document.createElement("style");
    style.textContent =
      "#slider{display:none;position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.9);" +
      "align-items:center;justify-content:center}" +
      "#slider.active{display:flex}" +
      "#slider-image{max-width:90vw;max-height:85vh;object-fit:contain}" +
      "#slider .close,#slider .prev,#slider .next{position:absolute;color:#fff;cursor:pointer;" +
      "user-select:none;font-size:40px;line-height:1;padding:12px;font-family:Arial,sans-serif}" +
      "#slider .close{top:8px;right:14px}" +
      "#slider .prev{left:8px;top:50%;transform:translateY(-50%)}" +
      "#slider .next{right:8px;top:50%;transform:translateY(-50%)}";
    document.head.appendChild(style);

    slider = document.createElement("div");
    slider.id = "slider";
    slider.innerHTML =
      '<span class="close">&times;</span>' +
      '<span class="prev">&#10094;</span>' +
      '<img id="slider-image" alt="">' +
      '<span class="next">&#10095;</span>';
    document.body.appendChild(slider);
  }

  const sliderImage = document.getElementById("slider-image");
  const closeBtn = slider.querySelector(".close");
  const prevBtn = slider.querySelector(".prev");
  const nextBtn = slider.querySelector(".next");

  let images = [];
  let current = 0;

  function showImage() {
    sliderImage.src = images[current].src;
  }

  // Делегирование: работает и для картинок, добавленных на страницу позже
  document.addEventListener("click", (e) => {
    const img = e.target.closest(".img img");
    if (!img) return;

    const gallery = img.closest(".img");
    images = Array.from(gallery.querySelectorAll("img"));
    current = images.indexOf(img);
    showImage();
    slider.classList.add("active");
  });

  if (nextBtn) nextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    current = (current + 1) % images.length;
    showImage();
  });

  if (prevBtn) prevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    current = (current - 1 + images.length) % images.length;
    showImage();
  });

  if (closeBtn) closeBtn.addEventListener("click", () => {
    slider.classList.remove("active");
  });

  slider.addEventListener("click", (e) => {
    if (e.target === slider) slider.classList.remove("active");
  });

  document.addEventListener("keydown", (e) => {
    if (!slider.classList.contains("active")) return;
    if (e.key === "Escape") slider.classList.remove("active");
    if (e.key === "ArrowRight" && nextBtn) nextBtn.click();
    if (e.key === "ArrowLeft" && prevBtn) prevBtn.click();
  });
})();
