/*
 * RedFCU website - local PC requirements checker.
 *
 * Compares the visitor's answers with the RedFCU Unity Editor plugin's
 * published tiers (Computer Specs.md) and with Ollama's own published
 * Windows and GPU requirements. Everything runs in this browser tab:
 * nothing is sent, saved, or uploaded, and no network request is made.
 */
(function () {
  "use strict";

  var form = document.querySelector("[data-pc-check-form]");
  if (!form) {
    return;
  }

  var placeholder = document.querySelector("[data-pc-placeholder]");
  var results = document.querySelector("[data-pc-results]");
  var resultsTitle = document.getElementById("pc-results-title");
  var errorsBox = document.querySelector("[data-pc-errors]");
  var redfcuPill = document.querySelector("[data-pc-redfcu-pill]");
  var redfcuSummary = document.querySelector("[data-pc-redfcu-summary]");
  var redfcuRows = document.querySelector("[data-pc-redfcu-rows]");
  var ollamaPill = document.querySelector("[data-pc-ollama-pill]");
  var ollamaSummary = document.querySelector("[data-pc-ollama-summary]");
  var ollamaRows = document.querySelector("[data-pc-ollama-rows]");

  form.hidden = false;
  if (placeholder) {
    placeholder.hidden = false;
  }

  function field(name) {
    return form.elements[name];
  }

  function textOf(name) {
    var select = field(name);
    if (!select || !select.value) {
      return "";
    }
    var option = select.options[select.selectedIndex];
    return option ? option.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function numberValue(name) {
    var input = field(name);
    var raw = input.value.trim();
    if (raw === "") {
      return null;
    }
    var value = Number(raw);
    if (!isFinite(value) || value < 0) {
      return NaN;
    }
    return value;
  }

  function gb(value) {
    var rounded = Math.round(value * 10) / 10;
    return String(rounded) + " GB";
  }

  function row(label, answer, tone, pill, note) {
    return {
      label: label,
      answer: answer || "Not answered",
      tone: tone,
      pill: pill,
      note: note
    };
  }

  function labels(list) {
    return list
      .map(function (item) {
        return item.label.toLowerCase();
      })
      .join(", ");
  }

  /* ------------------------------------------------------------------ */
  /* RedFCU Unity Editor plugin                                          */
  /* ------------------------------------------------------------------ */

  function evaluateRedfcu(os, unity, cpu, ram, disk, gpu) {
    var rows = [];

    if (os === "win11-64") {
      rows.push(row("Operating system", textOf("os"), "ok", "Meets recommended", "Windows 11, 64-bit meets the published operating system requirement and the recommended tier."));
    } else if (os === "win10-22h2") {
      rows.push(row("Operating system", textOf("os"), "ok", "Meets minimum", "Windows 10, 64-bit meets the published minimum. Windows 11 is listed for the recommended tier."));
    } else if (os === "win10-old") {
      rows.push(row("Operating system", textOf("os"), "ok", "Meets minimum", "Windows 10, 64-bit meets the published minimum for the RedFCU plugin. Ollama's own Windows requirement is newer (Windows 10 22H2 or newer)."));
    } else if (os === "win-32") {
      rows.push(row("Operating system", textOf("os"), "warn", "Below minimum", "The published requirements list Windows 10 or Windows 11, 64-bit. 32-bit Windows is not listed."));
    } else if (os === "win-unsure") {
      rows.push(row("Operating system", textOf("os"), "unknown", "Not sure", "The published requirements list Windows 10 or Windows 11, 64-bit. Check which Windows version and architecture you have."));
    } else if (os === "macos" || os === "linux" || os === "other") {
      rows.push(row("Operating system", textOf("os"), "warn", "Below minimum", "The project publishes Windows 10 or Windows 11, 64-bit only. No macOS, Linux, or other platform support has been published for the RedFCU plugin."));
    } else {
      rows.push(row("Operating system", "", "unknown", "Not answered", "Choose your operating system to check this requirement."));
    }

    if (unity === "lts") {
      rows.push(row("Unity version", textOf("unity"), "ok", "Meets recommended", "Unity 2022.3 LTS or Unity 2023 LTS is listed for the recommended tier and meets the Unity 2022.3+ minimum."));
    } else if (unity === "newer") {
      rows.push(row("Unity version", textOf("unity"), "ok", "Meets minimum", "A version at Unity 2022.3 or newer meets the published minimum. The recommended tier names Unity 2022.3 LTS and Unity 2023 LTS."));
    } else if (unity === "older") {
      rows.push(row("Unity version", textOf("unity"), "warn", "Below minimum", "The published requirements list Unity 2022.3 or newer."));
    } else if (unity === "none") {
      rows.push(row("Unity version", textOf("unity"), "warn", "Below minimum", "Unity is required: the plugin runs inside the Unity Editor, and the published requirements list Unity 2022.3 or newer."));
    } else if (unity === "unsure") {
      rows.push(row("Unity version", textOf("unity"), "unknown", "Not sure", "The published requirements list Unity 2022.3 or newer, with Unity 2022.3 LTS and Unity 2023 LTS recommended."));
    } else {
      rows.push(row("Unity version", "", "unknown", "Not answered", "Choose your Unity version to check this requirement."));
    }

    if (cpu === "high") {
      rows.push(row("Processor (CPU)", textOf("cpu"), "ok", "Meets optional high-end", "Ryzen 7 or Intel i7 or better is listed in the optional high-end tier."));
    } else if (cpu === "rec") {
      rows.push(row("Processor (CPU)", textOf("cpu"), "ok", "Meets recommended", "Intel i5-12600KF, Ryzen 5 5600X, or better is listed for the recommended tier."));
    } else if (cpu === "min") {
      rows.push(row("Processor (CPU)", textOf("cpu"), "ok", "Meets minimum", "A quad-core Intel i5 8th gen or Ryzen 3 3000 series meets the published minimum. Faster CPUs are listed for the recommended and optional high-end tiers."));
    } else if (cpu === "below") {
      rows.push(row("Processor (CPU)", textOf("cpu"), "warn", "Below minimum", "The published minimum lists a quad-core Intel i5 8th gen or Ryzen 3 3000 series."));
    } else if (cpu === "unsure") {
      rows.push(row("Processor (CPU)", textOf("cpu"), "unknown", "Not sure", "Compare your CPU with the published examples: quad-core Intel i5 8th gen or Ryzen 3 3000 series (minimum); Intel i5-12600KF or Ryzen 5 5600X or better (recommended); Ryzen 7 or Intel i7 or better (optional high-end)."));
    } else {
      rows.push(row("Processor (CPU)", "", "unknown", "Not answered", "Choose the closest CPU match to check this requirement."));
    }

    if (ram === null) {
      rows.push(row("Memory (RAM)", "", "unknown", "Not answered", "Enter your installed RAM in GB. The published tiers list 16 GB minimum, 32 GB recommended, and 64 GB for the optional high-end tier."));
    } else if (ram < 16) {
      rows.push(row("Memory (RAM)", gb(ram), "warn", "Below minimum", "The published minimum is 16 GB of RAM."));
    } else if (ram < 32) {
      rows.push(row("Memory (RAM)", gb(ram), "ok", "Meets minimum", "16 GB meets the published minimum. 32 GB is listed for the recommended tier and 64 GB for the optional high-end tier."));
    } else if (ram < 64) {
      rows.push(row("Memory (RAM)", gb(ram), "ok", "Meets recommended", "32 GB meets the recommended tier. 64 GB is listed for the optional high-end tier."));
    } else {
      rows.push(row("Memory (RAM)", gb(ram), "ok", "Meets optional high-end", "64 GB or more meets the optional high-end tier."));
    }

    if (disk === null) {
      rows.push(row("Free disk space", "", "unknown", "Not answered", "Enter free disk space in GB. The published tiers list 100 GB minimum, 100-200 GB recommended, and 200-400 GB for the optional high-end tier."));
    } else if (disk < 100) {
      rows.push(row("Free disk space", gb(disk), "warn", "Below minimum", "The published minimum is 100 GB of free disk space."));
    } else if (disk < 200) {
      rows.push(row("Free disk space", gb(disk), "ok", "Meets recommended", "100 GB or more meets the minimum, and this is within the recommended 100-200 GB range."));
    } else {
      rows.push(row("Free disk space", gb(disk), "ok", "Meets optional high-end", "200 GB or more covers the optional high-end 200-400 GB storage range and is above the 100 GB minimum."));
    }

    if (gpu === "none") {
      rows.push(row("Graphics card and driver", textOf("gpu"), "info", "Not required", "No GPU is required. The published requirements state that CPU inference is supported."));
    } else if (gpu === "nvidia-rec") {
      rows.push(row("Graphics card and driver", textOf("gpu"), "ok", "Optional GPU match", "A GTX 1050 Ti or better is listed as an optional GPU for the recommended tier. A GPU is not required."));
    } else if (gpu === "nvidia-high") {
      rows.push(row("Graphics card and driver", textOf("gpu"), "ok", "Optional high-end match", "An RTX 3090 or RTX 4090 is listed for the optional high-end tier for GPU-accelerated LLMs. A GPU is not required."));
    } else if (gpu === "nvidia-old") {
      rows.push(row("Graphics card and driver", textOf("gpu"), "info", "Not required", "A GPU is not required. This answer does not identify the card, so it cannot be matched to the optional GPU notes."));
    } else if (gpu === "amd-rocm" || gpu === "amd-other") {
      rows.push(row("Graphics card and driver", textOf("gpu"), "info", "Not required", "A GPU is not required. The published tiers name a GTX 1050 Ti or better (optional) and an RTX 3090 or RTX 4090 (optional high-end); this card is not one of those examples."));
    } else if (gpu === "unsure") {
      rows.push(row("Graphics card and driver", textOf("gpu"), "info", "Not required", "A GPU is not required. The optional GPU notes list a GTX 1050 Ti or better and an RTX 3090 or RTX 4090."));
    } else {
      rows.push(row("Graphics card and driver", "", "info", "Not answered", "A GPU is not required. Choose your graphics setup to compare it with the optional GPU notes."));
    }

    var fails = rows.filter(function (item) {
      return item.tone === "warn";
    });
    var unknowns = rows.filter(function (item) {
      return item.tone === "unknown";
    });
    var hasOk = rows.some(function (item) {
      return item.tone === "ok";
    });
    var overall;

    if (fails.length) {
      overall = {
        tone: "warn",
        pill: "Below published minimum",
        summary: "Your answers do not meet the published minimum in " + labels(fails) + ". Check the rows below and the published tiers."
      };
    } else if (unknowns.length) {
      overall = hasOk
        ? {
            tone: "unknown",
            pill: "Cannot confirm yet",
            summary: "The answered areas meet the published minimum, but " + labels(unknowns) + " could not be confirmed from these answers. Complete or check those items for a full result."
          }
        : {
            tone: "unknown",
            pill: "Not enough answers",
            summary: "There is not enough information to confirm the published requirements yet. Answer the questions above and check again."
          };
    } else {
      var osSupported = os === "win11-64" || os === "win10-22h2" || os === "win10-old";
      var unitySupported = unity === "lts" || unity === "newer";
      var highEnd =
        osSupported &&
        unitySupported &&
        cpu === "high" &&
        ram >= 64 &&
        disk >= 200 &&
        gpu === "nvidia-high";
      var recommended =
        os === "win11-64" &&
        unity === "lts" &&
        (cpu === "rec" || cpu === "high") &&
        ram >= 32 &&
        disk >= 100;

      if (highEnd) {
        overall = {
          tone: "ok",
          pill: "Meets optional high-end",
          summary: "Your answers meet the optional high-end tier, plus the minimum Windows and Unity requirements. Larger models still depend on the model and your setup, and this is not a performance guarantee."
        };
      } else if (recommended) {
        overall = {
          tone: "ok",
          pill: "Meets recommended",
          summary: "Your answers meet the published recommended tier. A GPU is optional for RedFCU, and this checklist does not guarantee speed or performance."
        };
      } else {
        overall = {
          tone: "ok",
          pill: "Meets minimum",
          summary: "Your answers meet the published minimum tier. The recommended tier also lists Windows 11, Unity 2022.3 LTS or 2023 LTS, an Intel i5-12600KF or Ryzen 5 5600X or better, and 32 GB of RAM."
        };
      }
    }

    return { rows: rows, overall: overall };
  }

  /* ------------------------------------------------------------------ */
  /* Ollama (separate project)                                           */
  /* ------------------------------------------------------------------ */

  function evaluateOllama(os, disk, gpu) {
    var rows = [];
    var platformInfo = os === "macos" || os === "linux";

    if (os === "win11-64" || os === "win10-22h2") {
      rows.push(row("Windows version", textOf("os"), "ok", "Meets Ollama requirement", "Ollama's Windows documentation lists Windows 10 22H2 or newer, Home or Pro. Your answer meets that."));
    } else if (os === "win10-old") {
      rows.push(row("Windows version", textOf("os"), "warn", "Below Ollama requirement", "Ollama's Windows documentation lists Windows 10 22H2 or newer, Home or Pro. This Windows 10 version is older than that."));
    } else if (os === "win-32") {
      rows.push(row("Windows version", textOf("os"), "warn", "Below Ollama requirement", "Ollama's Windows documentation lists Windows 10 22H2 or newer, Home or Pro. 32-bit Windows is not listed."));
    } else if (os === "win-unsure") {
      rows.push(row("Windows version", textOf("os"), "unknown", "Not sure", "Ollama's Windows documentation lists Windows 10 22H2 or newer, Home or Pro. Check your Windows version."));
    } else if (os === "macos") {
      rows.push(row("Operating system", textOf("os"), "info", "Check Ollama docs", "Ollama publishes a macOS download and supports Apple GPU acceleration via Metal. This checker does not verify macOS version or chip requirements; check Ollama's documentation. The RedFCU plugin still publishes Windows-only support."));
    } else if (os === "linux") {
      rows.push(row("Operating system", textOf("os"), "info", "Check Ollama docs", "Ollama publishes Linux downloads and documentation. This checker does not verify Linux distribution or driver requirements; check Ollama's documentation. The RedFCU plugin still publishes Windows-only support."));
    } else if (os === "other") {
      rows.push(row("Operating system", textOf("os"), "unknown", "Not sure", "Ollama's Windows documentation lists Windows 10 22H2 or newer, Home or Pro. Check Ollama's documentation for other platforms."));
    } else {
      rows.push(row("Operating system", "", "unknown", "Not answered", "Choose your operating system to check Ollama's Windows requirements."));
    }

    if (disk === null) {
      rows.push(row("Free disk space", "", "unknown", "Not answered", "Ollama's Windows documentation says the binary install needs at least 4 GB of free space, and models add tens to hundreds of GB."));
    } else if (disk < 4) {
      rows.push(row("Free disk space", gb(disk), "warn", "Below Ollama install need", "Ollama's Windows documentation says the install needs at least 4 GB of free space before models. Models add tens to hundreds of GB."));
    } else {
      var diskNote = "At least 4 GB is free for the Ollama install. Models add tens to hundreds of GB, so check the size of the model you plan to use in Ollama's library.";
      if (disk < 100) {
        diskNote += " This does not meet RedFCU's published 100 GB minimum for the plugin and models.";
      }
      rows.push(row("Free disk space", gb(disk), "ok", "Install fits; models vary", diskNote));
    }

    if (gpu === "nvidia-rec" || gpu === "nvidia-high") {
      rows.push(row("Graphics and driver", textOf("gpu"), "ok", "NVIDIA listed", "Ollama's Windows documentation lists NVIDIA 551.61 or newer drivers. Its GPU documentation lists compute capability 5.0+ and driver 550+, with driver 570+ for compute capability 5.0 through 6.2. Check your card's compute capability in Ollama's GPU docs."));
    } else if (gpu === "nvidia-old") {
      rows.push(row("Graphics and driver", textOf("gpu"), "unknown", "Check driver", "Ollama's Windows documentation lists NVIDIA 551.61 or newer drivers, and its GPU documentation lists driver 550+ (570+ for compute capability 5.0 through 6.2). Update the driver or check Ollama's GPU docs. Ollama can still fall back to CPU."));
    } else if (gpu === "amd-rocm") {
      rows.push(row("Graphics and driver", textOf("gpu"), "ok", "ROCm listed", "Ollama's GPU documentation lists this card for ROCm v7 / HIP7 acceleration on Windows. Vulkan is also enabled by default on Windows. Check the exact card list and driver stack in Ollama's GPU docs."));
    } else if (gpu === "amd-other") {
      rows.push(row("Graphics and driver", textOf("gpu"), "info", "Vulkan fallback", "Ollama's Windows documentation says a Vulkan-capable Radeon driver provides Vulkan acceleration. Vulkan is enabled by default on Windows and is the recommended fallback for some RDNA2 / RX 6000 systems that may not expose ROCm v7 on current Windows drivers. Check Ollama's GPU docs."));
    } else if (gpu === "none") {
      rows.push(row("Graphics and driver", textOf("gpu"), "info", "CPU only", "Ollama can run on CPU using system memory; speed depends on the CPU and model. No dedicated GPU is required by RedFCU either."));
    } else if (gpu === "unsure") {
      rows.push(row("Graphics and driver", textOf("gpu"), "unknown", "Not sure", "Check Ollama's GPU documentation for your card. Without a dedicated GPU, Ollama can run on CPU."));
    } else {
      rows.push(row("Graphics and driver", "", "unknown", "Not answered", "Choose your graphics setup to check Ollama's GPU notes. Without a dedicated GPU, Ollama can run on CPU."));
    }

    var fails = rows.filter(function (item) {
      return item.tone === "warn";
    });
    var unknowns = rows.filter(function (item) {
      return item.tone === "unknown";
    });
    var overall;

    if (fails.length) {
      overall = {
        tone: "warn",
        pill: "Below Ollama requirement",
        summary: "Ollama's own requirements are not met in " + labels(fails) + ". Check Ollama's documentation before installing."
      };
    } else if (platformInfo) {
      overall = {
        tone: "info",
        pill: "Check Ollama docs",
        summary: "Ollama publishes downloads for macOS and Linux, but this checker only checks Ollama's Windows requirements. Check Ollama's documentation for your platform. The RedFCU plugin itself publishes Windows-only support."
      };
    } else if (unknowns.length) {
      overall = {
        tone: "unknown",
        pill: "Cannot fully confirm",
        summary: "Some answers are missing or need checking against Ollama's documentation: " + labels(unknowns) + ". Check the rows below."
      };
    } else if (gpu === "amd-other") {
      overall = {
        tone: "info",
        pill: "Check Ollama GPU docs",
        summary: "Your Windows version and disk space meet the checked requirements. For an AMD Radeon card not on Ollama's ROCm v7 list, Ollama's Windows documentation points to a Vulkan-capable Radeon driver, with Vulkan enabled by default as the fallback for some RDNA2 / RX 6000 systems. Check Ollama's GPU documentation for your exact card and driver."
      };
    } else {
      overall = {
        tone: "ok",
        pill: "Windows requirements met",
        summary: "Your answers meet the Ollama Windows requirements checked here. Model memory (RAM or VRAM) needs vary by model, so check the model you plan to use. This is not a performance guarantee."
      };
    }

    return { rows: rows, overall: overall };
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */

  function pillClass(tone) {
    if (tone === "ok") {
      return "pill pill-ok";
    }
    if (tone === "warn") {
      return "pill pill-warn";
    }
    if (tone === "info") {
      return "pill pill-info";
    }
    return "pill";
  }

  function setOverall(pillNode, summaryNode, overall) {
    if (pillNode) {
      pillNode.className = pillClass(overall.tone);
      pillNode.textContent = overall.pill;
    }
    if (summaryNode) {
      summaryNode.textContent = overall.summary;
      summaryNode.setAttribute("data-tone", overall.tone);
    }
  }

  function renderRows(list, rows) {
    while (list.firstChild) {
      list.removeChild(list.firstChild);
    }
    rows.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "pc-result-item";

      var head = document.createElement("div");
      head.className = "pc-result-head";

      var label = document.createElement("span");
      label.className = "pc-result-label";
      label.textContent = item.label;

      var pill = document.createElement("span");
      pill.className = pillClass(item.tone);
      pill.textContent = item.pill;

      head.appendChild(label);
      head.appendChild(pill);

      var answer = document.createElement("p");
      answer.className = "pc-result-answer";
      answer.textContent = "Your answer: " + item.answer;

      var note = document.createElement("p");
      note.className = "pc-result-note";
      note.textContent = item.note;

      li.appendChild(head);
      li.appendChild(answer);
      li.appendChild(note);
      list.appendChild(li);
    });
  }

  function clearErrors() {
    if (!errorsBox) {
      return;
    }
    errorsBox.hidden = true;
    while (errorsBox.firstChild) {
      errorsBox.removeChild(errorsBox.firstChild);
    }
    ["ram", "disk"].forEach(function (name) {
      var input = field(name);
      if (input) {
        input.removeAttribute("aria-invalid");
      }
    });
  }

  function showErrors(problems) {
    if (!errorsBox) {
      return;
    }
    clearErrors();
    var heading = document.createElement("h3");
    heading.textContent = "Check these answers";
    var list = document.createElement("ul");
    problems.forEach(function (problem) {
      var li = document.createElement("li");
      li.textContent = problem.message;
      list.appendChild(li);
      var input = field(problem.name);
      if (input) {
        input.setAttribute("aria-invalid", "true");
      }
    });
    errorsBox.appendChild(heading);
    errorsBox.appendChild(list);
    errorsBox.hidden = false;
    errorsBox.focus();
  }

  function clearResults() {
    [redfcuRows, ollamaRows].forEach(function (list) {
      if (!list) {
        return;
      }
      while (list.firstChild) {
        list.removeChild(list.firstChild);
      }
    });
    [redfcuSummary, ollamaSummary].forEach(function (node) {
      if (node) {
        node.textContent = "";
        node.removeAttribute("data-tone");
      }
    });
    [redfcuPill, ollamaPill].forEach(function (node) {
      if (node) {
        node.className = "pill";
        node.textContent = "Result";
      }
    });
  }

  function runCheck() {
    clearErrors();

    var ram = numberValue("ram");
    var disk = numberValue("disk");
    var problems = [];

    if (isNaN(ram)) {
      problems.push({ name: "ram", message: "Enter memory (RAM) as a number in GB, such as 16." });
    }
    if (isNaN(disk)) {
      problems.push({ name: "disk", message: "Enter free disk space as a number in GB, such as 120." });
    }

    if (problems.length) {
      showErrors(problems);
      return;
    }

    var os = field("os").value;
    var unity = field("unity").value;
    var cpu = field("cpu").value;
    var gpu = field("gpu").value;

    var redfcu = evaluateRedfcu(os, unity, cpu, ram, disk, gpu);
    var ollama = evaluateOllama(os, disk, gpu);

    setOverall(redfcuPill, redfcuSummary, redfcu.overall);
    setOverall(ollamaPill, ollamaSummary, ollama.overall);
    renderRows(redfcuRows, redfcu.rows);
    renderRows(ollamaRows, ollama.rows);

    if (placeholder) {
      placeholder.hidden = true;
    }
    if (results) {
      results.hidden = false;
    }
    if (resultsTitle) {
      resultsTitle.focus();
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    runCheck();
  });

  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      clearErrors();
      clearResults();
      if (results) {
        results.hidden = true;
      }
      if (placeholder) {
        placeholder.hidden = false;
      }
    }, 0);
  });
})();
