(() => {
  "use strict";

  const THEME_KEY = "labvault-theme";

  const C_KEYWORDS = new Set([
    "auto", "break", "case", "const", "continue", "default", "do", "else",
    "enum", "extern", "for", "goto", "if", "inline", "register", "restrict",
    "return", "sizeof", "static", "struct", "switch", "typedef", "union",
    "volatile", "while"
  ]);

  const C_TYPES = new Set([
    "void", "char", "short", "int", "long", "float", "double", "signed",
    "unsigned", "size_t", "FILE", "Book", "Term", "PrintJob", "Node",
    "TreeNode", "StudentNode", "PartNode", "BSTNode", "Employee", "IndexEntry"
  ]);

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /**
   * Lightweight, safe C syntax highlighter.
   * Scans source character-by-character so strings, comments, and preprocessor
   * lines are never misparsed by regexes.
   */
  function highlightCCode(source) {
    const len = source.length;
    let out = "";
    let i = 0;

    while (i < len) {
      const ch = source[i];

      // Single-line comment
      if (ch === "/" && source[i + 1] === "/") {
        const end = source.indexOf("\n", i);
        const slice = end === -1 ? source.slice(i) : source.slice(i, end);
        out += `<span class="tok-com">${escapeHtml(slice)}</span>`;
        i += slice.length;
        continue;
      }

      // Multi-line comment
      if (ch === "/" && source[i + 1] === "*") {
        const end = source.indexOf("*/", i + 2);
        const slice = end === -1 ? source.slice(i) : source.slice(i, end + 2);
        out += `<span class="tok-com">${escapeHtml(slice)}</span>`;
        i += slice.length;
        continue;
      }

      // Preprocessor directive at start of line (or after leading whitespace)
      if (ch === "#" && (i === 0 || source[i - 1] === "\n" || /^[ \t]+$/.test(source.slice(source.lastIndexOf("\n", i - 1) + 1, i)))) {
        const end = source.indexOf("\n", i);
        const slice = end === -1 ? source.slice(i) : source.slice(i, end);
        out += `<span class="tok-pre">${escapeHtml(slice)}</span>`;
        i += slice.length;
        continue;
      }

      // String or character literal
      if (ch === '"' || ch === "'") {
        const quote = ch;
        let j = i + 1;
        while (j < len) {
          if (source[j] === "\\") {
            j += 2;
            continue;
          }
          if (source[j] === quote) {
            j++;
            break;
          }
          if (source[j] === "\n") {
            break;
          }
          j++;
        }
        const slice = source.slice(i, j);
        out += `<span class="tok-str">${escapeHtml(slice)}</span>`;
        i = j;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(source[i - 1]))) {
        let j = i + 1;
        while (j < len && /[0-9a-fA-FxX.]/.test(source[j])) {
          j++;
        }
        const slice = source.slice(i, j);
        out += `<span class="tok-num">${escapeHtml(slice)}</span>`;
        i = j;
        continue;
      }

      // Identifiers, keywords, types, and function calls
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < len && /[A-Za-z0-9_]/.test(source[j])) {
          j++;
        }
        const word = source.slice(i, j);
        if (C_KEYWORDS.has(word)) {
          out += `<span class="tok-kw">${escapeHtml(word)}</span>`;
        } else if (C_TYPES.has(word)) {
          out += `<span class="tok-type">${escapeHtml(word)}</span>`;
        } else {
          // Check if followed by '(' (skipping spaces) -> function name
          let k = j;
          while (k < len && (source[k] === " " || source[k] === "\t")) {
            k++;
          }
          if (source[k] === "(") {
            out += `<span class="tok-fn">${escapeHtml(word)}</span>`;
          } else {
            out += escapeHtml(word);
          }
        }
        i = j;
        continue;
      }

      out += escapeHtml(ch);
      i++;
    }

    return out;
  }

  function applyTheme(theme) {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);

    const icon = document.getElementById("theme-icon");
    const label = document.getElementById("theme-label");
    if (icon && label) {
      if (theme === "dark") {
        icon.textContent = "☀";
        label.textContent = "Light Mode";
      } else {
        icon.textContent = "☾";
        label.textContent = "Dark Mode";
      }
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      saved = null;
    }

    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;

    const initialTheme = saved || (prefersDark ? "dark" : "light");
    applyTheme(initialTheme);

    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          // Ignore storage errors in restricted environments
        }
      });
    }
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to legacy fallback
      }
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  function setActiveJumpButton(programId) {
    document.querySelectorAll(".jump-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.target === programId);
    });
  }

  function createJumpButton(prog) {
    const link = document.createElement("a");
    link.href = `#${prog.id}`;
    link.className = "jump-btn";
    link.dataset.target = prog.id;
    link.textContent = String(prog.number);
    link.title = `Part ${prog.part} • Program ${prog.number}: ${prog.title}`;
    link.setAttribute("aria-label", `Jump to Program ${prog.number}: ${prog.title}`);

    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.getElementById(prog.id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveJumpButton(prog.id);
        history.replaceState(null, "", `#${prog.id}`);
      }
    });

    return link;
  }

  function createProgramCard(prog) {
    const article = document.createElement("article");
    article.className = "program-card";
    article.id = prog.id;

    const partClass = prog.part === "A" ? "part-a" : "part-b";

    // Header
    const header = document.createElement("div");
    header.className = "card-header";

    const badges = document.createElement("div");
    badges.className = "card-badges";

    const partBadge = document.createElement("span");
    partBadge.className = `program-badge ${partClass}`;
    partBadge.textContent = `Part ${prog.part} • Program ${prog.number}`;

    const langBadge = document.createElement("span");
    langBadge.className = "lang-badge";
    langBadge.textContent = prog.language || "C";

    badges.append(partBadge, langBadge);

    const title = document.createElement("h3");
    title.className = "program-title";
    title.textContent = prog.title;

    const aim = document.createElement("p");
    aim.className = "program-aim";
    aim.textContent = prog.aim;

    header.append(badges, title, aim);

    // Code block
    const codeWrapper = document.createElement("div");
    codeWrapper.className = "code-wrapper";

    const toolbar = document.createElement("div");
    toolbar.className = "code-toolbar";

    const filename = document.createElement("span");
    filename.className = "code-filename";
    filename.textContent = prog.filename || `program_${prog.number}.c`;

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Copy Code";
    copyBtn.setAttribute("aria-label", `Copy code for Program ${prog.number}`);

    let copyTimer = null;
    copyBtn.addEventListener("click", async () => {
      const success = await copyText(prog.code);
      if (success) {
        copyBtn.textContent = "Copied!";
        copyBtn.classList.add("is-copied");
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          copyBtn.textContent = "Copy Code";
          copyBtn.classList.remove("is-copied");
        }, 2000);
      }
    });

    toolbar.append(filename, copyBtn);

    const codeScroll = document.createElement("div");
    codeScroll.className = "code-scroll";

    const pre = document.createElement("pre");
    pre.className = "code-block";

    const codeEl = document.createElement("code");
    codeEl.innerHTML = highlightCCode(prog.code);

    pre.appendChild(codeEl);
    codeScroll.appendChild(pre);
    codeWrapper.append(toolbar, codeScroll);

    // Sample I/O
    const ioGrid = document.createElement("div");
    ioGrid.className = "io-grid";

    const inputBox = document.createElement("div");
    inputBox.className = "io-box";
    const inputLabel = document.createElement("div");
    inputLabel.className = "io-label";
    inputLabel.textContent = "Sample Input";
    const inputPre = document.createElement("pre");
    inputPre.className = "io-pre";
    inputPre.textContent = prog.sampleInput;
    inputBox.append(inputLabel, inputPre);

    const outputBox = document.createElement("div");
    outputBox.className = "io-box";
    const outputLabel = document.createElement("div");
    outputLabel.className = "io-label";
    outputLabel.textContent = "Expected Output";
    const outputPre = document.createElement("pre");
    outputPre.className = "io-pre";
    outputPre.textContent = prog.sampleOutput;
    outputBox.append(outputLabel, outputPre);

    ioGrid.append(inputBox, outputBox);

    article.append(header, codeWrapper, ioGrid);
    return article;
  }

  function observeActiveProgram() {
    if (!("IntersectionObserver" in window)) return;

    const cards = document.querySelectorAll(".program-card");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveJumpButton(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: "-140px 0px -65% 0px",
        threshold: 0
      }
    );

    cards.forEach((card) => observer.observe(card));
  }

  function renderPrograms() {
    const programs = Array.isArray(window.LAB_PROGRAMS) ? window.LAB_PROGRAMS : [];
    const jumpA = document.getElementById("jump-part-a");
    const jumpB = document.getElementById("jump-part-b");
    const listA = document.getElementById("part-a-list");
    const listB = document.getElementById("part-b-list");

    if (!jumpA || !jumpB || !listA || !listB) return;

    programs.forEach((prog) => {
      const btn = createJumpButton(prog);
      const card = createProgramCard(prog);

      if (prog.part === "A") {
        jumpA.appendChild(btn);
        listA.appendChild(card);
      } else {
        jumpB.appendChild(btn);
        listB.appendChild(card);
      }
    });

    if (programs.length > 0) {
      setActiveJumpButton(programs[0].id);
    }
    observeActiveProgram();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    renderPrograms();
  });
})();
