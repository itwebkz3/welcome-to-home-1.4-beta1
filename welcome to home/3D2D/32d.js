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

function showGroup(groupId, button) {
  // Скрываем обе группы
  document.getElementById('games').style.display = 'none';
  document.getElementById('web').style.display = 'none';

  // Показываем выбранную группу
  document.getElementById(groupId).style.display = 'block';

  // Обновляем оформление кнопок
  document.querySelectorAll('.group-btn').forEach(function(btn) {
    btn.classList.remove('active');
  });

  button.classList.add('active');

  // Возвращаемся к началу страницы
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

function home() 
{
    window.location.href="../index.html";
}

const gobackBtn = document.querySelector(".go-back");
gobackBtn.addEventListener("click", goback);

window.addEventListener("scroll", trackScroll);

function trackScroll() {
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

const galleries = document.querySelectorAll(".img");

const slider = document.getElementById("slider");
const sliderImage = document.getElementById("slider-image");

const closeBtn = document.querySelector(".close");
const prevBtn = document.querySelector(".prev");
const nextBtn = document.querySelector(".next");

let images = [];
let current = 0;

galleries.forEach(gallery => {
    const galleryImages = gallery.querySelectorAll("img");

    galleryImages.forEach((img, index) => {
        img.addEventListener("click", () => {
            images = galleryImages;
            current = index;
            showImage();
            slider.classList.add("active");
        });
    });
});

function showImage() {
    sliderImage.src = images[current].src;
}

nextBtn.addEventListener("click", () => {
    current = (current + 1) % images.length;
    showImage();
});

prevBtn.addEventListener("click", () => {
    current = (current - 1 + images.length) % images.length;
    showImage();
});

closeBtn.addEventListener("click", () => {
    slider.classList.remove("active");
});

slider.addEventListener("click", (e) => {
    if (e.target === slider) {
        slider.classList.remove("active");
    }
});


document.addEventListener("keydown", (e) => {
    if (!slider.classList.contains("active")) return;

    if (e.key === "ArrowRight") nextBtn.click();
    if (e.key === "ArrowLeft") prevBtn.click();
    if (e.key === "Escape") slider.classList.remove("active");
});

let storedArticles = JSON.parse(localStorage.getItem("movedArticles")) || [];

// Кнопка "+" — переместить всю статью на plus.html
document.querySelectorAll(".moveBtn").forEach((btn) => {
    btn.addEventListener("click", function () {
        const article = this.closest(".myArticle");

        if (!article) return;

        storedArticles.push(article.outerHTML);
        localStorage.setItem("movedArticles", JSON.stringify(storedArticles));

        window.location.href = "../plus.html";
    });
});

// Кнопка "−" — удалить всю статью
document.querySelectorAll(".removeBtn").forEach((btn) => {
    btn.addEventListener("click", function () {
        const article = this.closest(".myArticle");

        if (article) {
            article.remove();
        }
    });
});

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
