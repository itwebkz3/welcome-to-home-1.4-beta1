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

function updateclock()
{
    let date = new Date();
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let seconds = date.getSeconds();
    if(hours < 10) hours = '0' + hours
    if(minutes < 10) minutes = '0' + minutes
    if(seconds < 10) seconds = '0' + seconds
    clock.textContent = `${hours}:${minutes}:${seconds}`;
}
setInterval(updateclock, 1000)

function update()
{
    let date = new Date();
    let year = date.getFullYear();
    let mouth = date.getMonth() + 1;
    let day = date.getDate();
    if(mouth < 10) mouth = '0' + mouth
    if(day < 10) day = '0' + day
    calen.textContent = `${year}年.${mouth}月.${day}日`;
}
setInterval (update, 1000)


function plus()
{
    window.location.href="plus.html";
}

function calculator()
{
    window.location.href="calculator.html";
}

function dd ()
{
    window.location.href="../3D.2D.html";
}

function programaz()
{
    window.location.href="../program az.html";
}

function catalogpro()
{
    window.location.href="../catalogpro.html";
}

function progmist()
{
  window.location.href="../progmist.html";
}

function ide()
{
  window.location.href="../IDE/ide.html";
}

function game()
{
  window.location.href="../game/minigames.html";
}

// 1. ОТКРЫТИЕ ОКН
const openButtons = document.querySelectorAll('.open-btn');

openButtons.forEach(button => {
  button.addEventListener('click', () => {
    // Получаем ID нужного окна из атрибута data-target кнопки
    const modalId = button.getAttribute('data-target');
    const modal = document.getElementById(modalId);
    
    if (modal) {
      modal.showModal();
    }
  });
});

// 2. ЗАКРЫТИЕ ПО КНОПКЕ "ЗАКРЫТЬ"
const closeButtons = document.querySelectorAll('.close-btn');

closeButtons.forEach(button => {
  button.addEventListener('click', () => {
    // Находим ближайшее родительское окно <dialog> и закрываем его
    const modal = button.closest('dialog');
    if (modal) {
      modal.close();
    }
  });
});

// 3. ЗАКРЫТИЕ ПО КЛИКУ НА ФОН (BACKDROP)
const allModals = document.querySelectorAll('dialog');

allModals.forEach(modal => {
  modal.addEventListener('click', (event) => {
    const rect = modal.getBoundingClientRect();
    const isInDialog = (
      rect.top <= event.clientY &&
      event.clientY <= rect.bottom &&
      rect.left <= event.clientX &&
      event.clientX <= rect.right
    );
    if (!isInDialog) {
      modal.close();
    }
  });
});


