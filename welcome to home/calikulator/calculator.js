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

let display = document.querySelector(".display");

let buttons = Array.from(document.querySelectorAll(".button"));

buttons.map((button) => {
    button.addEventListener("click", (e) => {
        switch(e.target.innerText) {
            case "X":
                display.innerText = display.innerText.length > 1
                ? display.innerText.slice(0, -1)
                : "0";
                break;
            case "AC":
                display.innerText = "0";
                break;
            case "=":
                try {
                display.innerText = eval(display.innerText);
                } catch (e) {
                    display.innerText = "Error!";
                }
                break;
            case "%":
                let passedText = display.innerText + "/100";
                display.innerText = eval(passedText);
                break;
            case "+/-":
                display.innerText = "-";
                break;
        default:
            if (display.innerText === "0" && e.target.innerText !== ".") {
                display.innerText = e.target.innerText;
            } else{
                display.innerText += e.target.innerText;
            }
        }
    });
});

function home()
{
    window.location.href="index.html";
}

function history()
{
    window.location.href="historysite.html";
}