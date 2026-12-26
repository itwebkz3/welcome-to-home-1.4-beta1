const button = document.getElementById("themeToggle");

if (button) button.addEventListener("click", () => {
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

(function () {
  "use strict";

  var PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
  var WANDBOX_URL = "https://wandbox.org/api/compile.json";
  var WANDBOX_COMPILERS = { c: "gcc-head-c", cpp: "gcc-head-pp" };

  // Заменяет input() на версию, которая показывает окно ввода
  var PY_INPUT =
    "import builtins, js\n" +
    "def _mc_input(prompt=''):\n" +
    "    p = str(prompt)\n" +
    "    v = js.window.__mcInput(p if p else 'Ввод:')\n" +
    "    if v is None:\n" +
    "        raise EOFError('EOF when reading a line')\n" +
    "    print(p + str(v))\n" +
    "    return str(v)\n" +
    "builtins.input = _mc_input\n";

  var TEMPLATES = {
    python:
'name = input("Как тебя зовут? ")\nprint("Привет,", name + "!")\n\nfor i in range(1, 6):\n    print(i, "в квадрате =", i * i)\n',
    c:
'#include <stdio.h>\n\nint main(void) {\n    char name[100];\n    printf("Как тебя зовут? ");\n    scanf("%99s", name);\n    printf("Привет, %s!\\n", name);\n    for (int i = 1; i <= 5; i++)\n        printf("%d в квадрате = %d\\n", i, i * i);\n    return 0;\n}\n',
    cpp:
'#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    cout << "Как тебя зовут? ";\n    cin >> name;\n    cout << "Привет, " << name << "!" << endl;\n    for (int i = 1; i <= 5; i++)\n        cout << i << " в квадрате = " << i * i << endl;\n    return 0;\n}\n'
  };

  var $lang = document.getElementById("lang");
  var $code = document.getElementById("code");
  var $stdin = document.getElementById("stdin");
  var $out = document.getElementById("out");
  var $run = document.getElementById("runBtn");
  var $clear = document.getElementById("clearBtn");
  var $status = document.getElementById("status");

  var currentLang = "python";
  var pyodidePromise = null;

  /* ---------- сохранение кода ---------- */
  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function save(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }

  function loadCodeFor(lang) {
    $code.value = load("mc_code_" + lang) || TEMPLATES[lang];
  }
  function saveCode() { save("mc_code_" + currentLang, $code.value); }

  var savedLang = load("mc_lang");
  if (savedLang && TEMPLATES[savedLang]) { currentLang = savedLang; $lang.value = savedLang; }
  loadCodeFor(currentLang);
  $stdin.value = load("mc_stdin") || "";

  $lang.addEventListener("change", function () {
    saveCode();
    currentLang = $lang.value;
    save("mc_lang", currentLang);
    loadCodeFor(currentLang);
  });
  $code.addEventListener("input", saveCode);
  $stdin.addEventListener("input", function () { save("mc_stdin", $stdin.value); });

  /* Tab в редакторе вставляет отступ */
  $code.addEventListener("keydown", function (e) {
    if (e.key === "Tab") {
      e.preventDefault();
      var s = $code.selectionStart, en = $code.selectionEnd;
      $code.value = $code.value.slice(0, s) + "    " + $code.value.slice(en);
      $code.selectionStart = $code.selectionEnd = s + 4;
      saveCode();
    }
  });

  /* ---------- вывод ---------- */
  function print(text, cls) {
    var span = document.createElement("span");
    if (cls) span.className = cls;
    span.textContent = text;
    $out.appendChild(span);
    $out.scrollTop = $out.scrollHeight;
  }
  function setStatus(t) { $status.textContent = t; }
  $clear.addEventListener("click", function () { $out.textContent = ""; });

  /* ---------- base64 с поддержкой UTF-8 ---------- */
  function b64enc(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64dec(b64) {
    if (!b64) return "";
    try {
      var bin = atob(b64.replace(/\s/g, "")), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    } catch (e) { return ""; }
  }

  /* ---------- Python (Pyodide) ---------- */
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src; s.onload = resolve;
      s.onerror = function () { reject(new Error("Не удалось загрузить " + src)); };
      document.head.appendChild(s);
    });
  }
  function getPyodide() {
    if (!pyodidePromise) {
      pyodidePromise = loadScript(PYODIDE_URL + "pyodide.js")
        .then(function () { return window.loadPyodide({ indexURL: PYODIDE_URL }); })
        .catch(function (e) { pyodidePromise = null; throw e; });
    }
    return pyodidePromise;
  }

  async function runPython(code, stdinText) {
    setStatus("Загружаю Python…");
    var py = await getPyodide();
    setStatus("Выполняю…");

    var lines = stdinText === "" ? [] : stdinText.replace(/\r/g, "").split("\n");
    var pos = 0;
    // Сначала берём строки из поля «Ввод», потом спрашиваем в окне ввода
    window.__mcInput = function (msg) {
      if (pos < lines.length) return lines[pos++];
      var v = window.prompt(msg || "Ввод для программы:");
      return v === null ? null : v;
    };
    py.setStdin({ stdin: function () { return window.__mcInput(); } });
    py.runPython(PY_INPUT);
    py.setStdout({ batched: function (s) { print(s + "\n"); } });
    py.setStderr({ batched: function (s) { print(s + "\n", "err"); } });

    var ns = py.globals.get("dict")();
    try {
      await py.runPythonAsync(code, { globals: ns });
      return true;
    } catch (e) {
      var msg = String(e && e.message ? e.message : e).trim();
      print(msg + "\n", "err");
      return false;
    } finally {
      ns.destroy();
    }
  }

  /* ---------- C / C++ (Wandbox, ключ не нужен) ---------- */
  async function runNative(lang, code, stdinText) {
    // C/C++ работают на сервере, поэтому ввод нужен до запуска
    if (stdinText.trim() === "" && /\b(scanf|fscanf|cin|getline|fgets|gets|getchar)\b/.test(code)) {
      var collected = [], q;
      while ((q = window.prompt("Ввод для программы, строка " + (collected.length + 1) +
             ".\nПустая строка или «Отмена» — закончить ввод."))) {
        collected.push(q);
      }
      if (collected.length) stdinText = collected.join("\n") + "\n";
    }

    setStatus("Компилирую и запускаю…");
    var resp;
    try {
      resp = await fetch(WANDBOX_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compiler: WANDBOX_COMPILERS[lang],
          code: code,
          stdin: stdinText,
          save: false
        })
      });
    } catch (e) {
      print("Нет связи с сервером компиляции (wandbox.org).\n" +
            "Причина: " + (e && e.message ? e.message : e) + "\n" +
            "Проверь интернет, отключи VPN или блокировщик рекламы и попробуй ещё раз.\n", "err");
      return false;
    }
    if (!resp.ok) {
      var body = "";
      try { body = await resp.text(); } catch (e) {}
      print("Ошибка сервера: HTTP " + resp.status + (body ? "\n" + body.slice(0, 300) : "") + "\n", "err");
      return false;
    }

    var r;
    try { r = await resp.json(); }
    catch (e) { print("Сервер вернул непонятный ответ.\n", "err"); return false; }

    function nl(t) { return t + (t.endsWith("\n") ? "" : "\n"); }
    var ok = String(r.status) === "0" && !r.signal;

    if (r.compiler_error) print(nl(r.compiler_error), ok ? "" : "err");
    if (r.program_output) print(nl(r.program_output));
    if (r.program_error) print(nl(r.program_error), "err");
    if (r.signal) print("[программа завершена сигналом: " + r.signal + "]\n", "err");
    else if (!ok) print("[код завершения: " + r.status + "]\n", "err");
    return ok;
  }

  /* ---------- запуск ТОЛЬКО по кнопке ---------- */
  $run.addEventListener("click", async function () {
    var code = $code.value;
    if (!code.trim()) { print("Код пустой.\n", "err"); return; }
    $run.disabled = true;
    $out.textContent = "";
    var t0 = performance.now();
    try {
      var ok = currentLang === "python"
        ? await runPython(code, $stdin.value)
        : await runNative(currentLang, code, $stdin.value);
      setStatus((ok ? "Готово" : "Завершено с ошибкой") + " · " + ((performance.now() - t0) / 1000).toFixed(2) + " с");
    } catch (e) {
      print(String(e && e.message ? e.message : e) + "\n", "err");
      setStatus("Ошибка");
    } finally {
      $run.disabled = false;
    }
  });
})();