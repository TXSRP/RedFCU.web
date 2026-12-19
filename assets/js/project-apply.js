/*
 * RedFCU website - Verified Project application form.
 *
 * The form sends nothing. It validates the answers in this browser, builds a
 * JSON file, and offers it as a download. The applicant then sends that file
 * to a staff member themselves. The staff-side reader lives in staff.js.
 */
(function () {
  "use strict";

  var form = document.querySelector("[data-apply-form]");

  if (!form) {
    return;
  }

  var resultPanel = document.querySelector("[data-apply-result]");
  var errorBox = document.querySelector("[data-apply-errors]");
  var errorCount = document.querySelector("[data-apply-error-count]");
  var errorList = document.querySelector("[data-apply-error-list]");
  var msg = document.querySelector("[data-apply-msg]");
  var resultMsg = document.querySelector("[data-apply-result-msg]");
  var fileNameOut = document.querySelector("[data-apply-file]");

  var lastJSON = "";
  var lastFileName = "";

  var MAX = {
    name: 120,
    discord: 80,
    discordId: 36,
    projectName: 120,
    projectUrl: 300,
    creatorId: 30,
    evidence: 4000,
    notes: 2000
  };

  var ROLES = ["owner", "co-owner", "authorized-representative", "team-member"];
  var PLATFORMS = ["discord", "github", "unity", "itch", "steam", "youtube", "x", "other"];

  var REQUIRED_CHECKS = [
    "confirmAccurate",
    "confirmAuthority",
    "confirmNotLegal",
    "confirmNotPlatform",
    "confirmDecision",
    "confirmServerSetup"
  ];

  function value(id) {
    var node = document.getElementById(id);
    return node ? String(node.value || "").trim() : "";
  }

  function setMessage(node, text, ok) {
    if (!node) {
      return;
    }

    node.textContent = text || "";
    node.classList.toggle("is-ok", Boolean(ok));
  }

  function selectedPlatforms() {
    var nodes = form.querySelectorAll('input[name="platforms"]:checked');
    var out = [];

    for (var i = 0; i < nodes.length; i += 1) {
      out.push(nodes[i].value);
    }

    return out;
  }

  var multi = form.querySelector("[data-multi]");
  var multiToggle = multi ? multi.querySelector("[data-multi-toggle]") : null;
  var multiMenu = multi ? multi.querySelector("[data-multi-menu]") : null;
  var multiLabel = multi ? multi.querySelector("[data-multi-label]") : null;

  function multiInputs() {
    if (!multiMenu) {
      return [];
    }

    return Array.prototype.slice.call(
      multiMenu.querySelectorAll('input[type="checkbox"]')
    );
  }

  function platformLabel(value) {
    var input = multiMenu
      ? multiMenu.querySelector('input[type="checkbox"][value="' + value + '"]')
      : null;
    var label = input && input.parentNode ? input.parentNode.querySelector("span") : null;
    return label ? label.textContent.trim() : value;
  }

  function updateMulti() {
    if (!multi || !multiToggle || !multiLabel) {
      return;
    }

    var labels = selectedPlatforms().map(platformLabel);
    var hasValue = labels.length > 0;

    multiLabel.textContent = hasValue ? labels.join(", ") : "Choose platforms";
    multi.classList.toggle("has-value", hasValue);

    if (hasValue) {
      multiToggle.setAttribute("title", labels.join(", "));
    } else {
      multiToggle.removeAttribute("title");
    }
  }

  function multiOpen() {
    return Boolean(multi && multiMenu && !multiMenu.hidden);
  }

  function closeMulti() {
    if (!multi || !multiToggle || !multiMenu) {
      return;
    }

    multiToggle.setAttribute("aria-expanded", "false");
    multiMenu.hidden = true;
  }

  function openMulti(focusEdge) {
    if (!multi || !multiToggle || !multiMenu) {
      return;
    }

    multiToggle.setAttribute("aria-expanded", "true");
    multiMenu.hidden = false;

    if (!focusEdge) {
      return;
    }

    var inputs = multiInputs();
    var target = focusEdge === "last" ? inputs[inputs.length - 1] : inputs[0];

    if (target) {
      target.focus();
    }
  }

  function moveMultiFocus(current, step) {
    var inputs = multiInputs();

    if (!inputs.length) {
      return;
    }

    var index = inputs.indexOf(current);
    index = (index + step + inputs.length) % inputs.length;
    inputs[index].focus();
  }

  function checked(name) {
    var node = form.querySelector('input[name="' + name + '"]');
    return Boolean(node && node.checked);
  }

  function isHttpsUrl(text) {
    if (!/^https:\/\/[^\s]+$/i.test(text)) {
      return false;
    }

    try {
      var url = new window.URL(text);
      return url.protocol === "https:" && url.hostname.indexOf(".") !== -1;
    } catch (error) {
      return false;
    }
  }

  function isUserId(text) {
    /* Discord IDs are numeric. Yapin IDs are UUIDs, for example
       8a2c94c1-de91-4e73-a425-dfd178c390dc. */
    return (
      /^\d{5,25}$/.test(text) ||
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(text)
    );
  }

  function isCreatorId(text) {
    return /^RFCU-VC-\d{4}-[A-Z0-9]{6}$/.test(text);
  }

  function validate() {
    var errors = [];
    var name = value("applicant-name");
    var discord = value("applicant-discord");
    var discordId = value("applicant-discord-id");
    var projectName = value("project-name");
    var projectUrl = value("project-url");
    var role = value("applicant-role");
    var creatorId = value("creator-id").toUpperCase();
    var platforms = selectedPlatforms();
    var evidence = value("evidence");
    var notes = value("notes");

    if (!name) {
      errors.push({ id: "applicant-name", text: "Enter your name or creator name." });
    } else if (name.length > MAX.name) {
      errors.push({ id: "applicant-name", text: "Keep the name to " + MAX.name + " characters or fewer." });
    }

    if (!discord) {
      errors.push({ id: "applicant-discord", text: "Enter your Discord username." });
    } else if (discord.length > MAX.discord) {
      errors.push({ id: "applicant-discord", text: "Keep the Discord username to " + MAX.discord + " characters or fewer." });
    } else if (/^https?:\/\//i.test(discord)) {
      errors.push({ id: "applicant-discord", text: "Enter a username, not a web address." });
    }

    if (discordId && !isUserId(discordId)) {
      errors.push({
        id: "applicant-discord-id",
        text: "Use a numeric Discord ID, or a Yapin ID in the form 8a2c94c1-de91-4e73-a425-dfd178c390dc."
      });
    }

    if (!projectName) {
      errors.push({ id: "project-name", text: "Enter the project name." });
    } else if (projectName.length > MAX.projectName) {
      errors.push({ id: "project-name", text: "Keep the project name to " + MAX.projectName + " characters or fewer." });
    }

    if (!projectUrl) {
      errors.push({ id: "project-url", text: "Enter the main project URL." });
    } else if (projectUrl.length > MAX.projectUrl) {
      errors.push({ id: "project-url", text: "Keep the URL to " + MAX.projectUrl + " characters or fewer." });
    } else if (!isHttpsUrl(projectUrl)) {
      errors.push({
        id: "project-url",
        text: "Use a full public address that starts with https://. Plain http:// is not accepted because it is not secure."
      });
    }

    if (ROLES.indexOf(role) === -1) {
      errors.push({ id: "applicant-role", text: "Choose your role for this project." });
    }

    if (creatorId && !isCreatorId(creatorId)) {
      errors.push({
        id: "creator-id",
        text: "Use the Verified Creator ID in the form RFCU-VC-2026-XXXXXX, or leave the field blank."
      });
    }

    if (!platforms.length) {
      errors.push({ id: "platforms-field", text: "Choose at least one platform where the project appears." });
    }

    if (!evidence) {
      errors.push({ id: "evidence", text: "Add at least one piece of evidence." });
    } else if (evidence.length < 10) {
      errors.push({ id: "evidence", text: "Add a little more detail, such as a link and what it shows." });
    } else if (evidence.length > MAX.evidence) {
      errors.push({ id: "evidence", text: "Keep the evidence to " + MAX.evidence + " characters or fewer." });
    }

    if (notes.length > MAX.notes) {
      errors.push({ id: "notes", text: "Keep the notes to " + MAX.notes + " characters or fewer." });
    }

    for (var i = 0; i < REQUIRED_CHECKS.length; i += 1) {
      if (!checked(REQUIRED_CHECKS[i])) {
        errors.push({ id: "confirmations-field", text: "All six confirmations are required." });
        break;
      }
    }

    return {
      ok: errors.length === 0,
      errors: errors,
      data: {
        name: name,
        discord: discord,
        discordId: discordId,
        projectName: projectName,
        projectUrl: projectUrl,
        role: role,
        creatorId: creatorId,
        platforms: platforms,
        evidence: evidence,
        notes: notes
      }
    };
  }

  function errorNode(id) {
    return document.querySelector('[data-error-for="' + id + '"]');
  }

  function fieldNode(id) {
    if (id === "platforms-field" || id === "confirmations-field") {
      return document.getElementById(id);
    }

    return document.getElementById(id);
  }

  function fieldIdFor(event) {
    var target = event.target;
    var fieldset = target.closest ? target.closest("fieldset") : null;

    if (target.type === "checkbox" && fieldset && fieldset.id) {
      return fieldset.id;
    }

    return target.id || (fieldset && fieldset.id);
  }

  function clearFieldError(id) {
    var error = errorNode(id);
    var field = fieldNode(id);

    if (error) {
      error.textContent = "";
    }

    if (field) {
      field.removeAttribute("aria-invalid");
    }

    if (field && field.querySelectorAll) {
      field.querySelectorAll("input").forEach(function (input) {
        input.removeAttribute("aria-invalid");
      });
    }

    if (errorList) {
      errorList.querySelectorAll("[data-summary-for]").forEach(function (link) {
        if (link.getAttribute("data-summary-for") === id) {
          link.parentNode.remove();
        }
      });

      if (!errorList.children.length && errorBox) {
        errorBox.hidden = true;
      } else if (errorCount) {
        errorCount.textContent =
          errorList.children.length === 1
            ? "1 field needs attention."
            : errorList.children.length + " fields need attention.";
      }
    }
  }

  function clearErrors() {
    form.querySelectorAll("[data-error-for]").forEach(function (node) {
      node.textContent = "";
    });

    form.querySelectorAll("[aria-invalid]").forEach(function (node) {
      node.removeAttribute("aria-invalid");
    });

    if (errorBox) {
      errorBox.hidden = true;
    }

    if (errorList) {
      errorList.textContent = "";
    }
  }

  function showErrors(errors) {
    clearErrors();

    if (!errorBox || !errorList) {
      return;
    }

    errors.forEach(function (error) {
      var node = errorNode(error.id);
      var field = fieldNode(error.id);

      if (node) {
        node.textContent = error.text;
      }

      if (field) {
        field.setAttribute("aria-invalid", "true");

        if (!field.matches("input, select, textarea")) {
          field.querySelectorAll("input, select, textarea").forEach(function (input) {
            input.setAttribute("aria-invalid", "true");
          });
        }
      }

      var item = document.createElement("li");
      var link = document.createElement("a");
      var label = fieldLabel(error.id);

      link.href = "#" + error.id;
      link.textContent = label + ": " + error.text;
      link.setAttribute("data-summary-for", error.id);
      link.addEventListener("click", function (event) {
        event.preventDefault();
        focusField(error.id);
      });

      item.appendChild(link);
      errorList.appendChild(item);
    });

    if (errorCount) {
      errorCount.textContent =
        errors.length === 1
          ? "1 field needs attention."
          : errors.length + " fields need attention.";
    }

    errorBox.hidden = false;
    errorBox.focus();
  }

  function fieldLabel(id) {
    var labels = {
      "applicant-name": "Name or creator name",
      "applicant-discord": "Discord username",
      "applicant-discord-id": "Discord or Yapin user ID",
      "project-name": "Project name",
      "project-url": "Main project URL",
      "applicant-role": "Your role",
      "creator-id": "Verified Creator ID",
      "platforms-field": "Where the project appears",
      evidence: "Evidence",
      notes: "Anything else",
      "confirmations-field": "Confirmations"
    };

    return labels[id] || "This field";
  }

  function focusField(id) {
    var field = fieldNode(id);

    if (!field) {
      return;
    }

    if (field.matches("input, select, textarea")) {
      field.focus();
      return;
    }

    var toggle = field.querySelector("[data-multi-toggle]");

    if (toggle) {
      toggle.focus();
      return;
    }

    field.focus();

    var first = field.querySelector("input, select, textarea");

    if (first && document.activeElement !== first) {
      first.focus();
    }
  }

  function pad(number, length) {
    var text = String(number);

    while (text.length < length) {
      text = "0" + text;
    }

    return text;
  }

  function slug(text) {
    var out = String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);

    return out || "application";
  }

  function buildApplication(data) {
    var now = new Date();

    return {
      type: "redfcu.verified-project.application",
      version: 1,
      created: now.toISOString(),
      note: "Unsigned self-reported application. RedFCU staff must confirm the sender and the evidence before accepting it.",
      application: {
        name: data.name,
        discord: data.discord,
        discordId: data.discordId,
        projectName: data.projectName,
        projectUrl: data.projectUrl,
        role: data.role,
        creatorId: data.creatorId,
        platforms: data.platforms,
        evidence: data.evidence,
        notes: data.notes
      },
      confirmations: {
        accurate: checked("confirmAccurate"),
        authority: checked("confirmAuthority"),
        notLegal: checked("confirmNotLegal"),
        notPlatform: checked("confirmNotPlatform"),
        mayDecline: checked("confirmDecision"),
        serverSetup: checked("confirmServerSetup")
      }
    };
  }

  function makeFileName(projectName) {
    var now = new Date();
    var stamp =
      now.getUTCFullYear() +
      pad(now.getUTCMonth() + 1, 2) +
      pad(now.getUTCDate(), 2);

    return "redfcu-project-application-" + slug(projectName) + "-" + stamp + ".json";
  }

  function download(text, fileName) {
    if (!window.Blob || !window.URL || !window.URL.createObjectURL) {
      return false;
    }

    var blob = new window.Blob([text], { type: "application/json" });
    var link = document.createElement("a");

    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(function () {
      window.URL.revokeObjectURL(link.href);
    }, 1000);

    return true;
  }

  function showResult(ok) {
    if (!resultPanel) {
      return;
    }

    if (fileNameOut) {
      fileNameOut.textContent = lastFileName;
    }

    resultPanel.hidden = false;
    resultPanel.focus();
    setMessage(
      resultMsg,
      ok
        ? "Download started. If no file appears, use “Copy JSON instead”."
        : "This browser cannot download files from a page. Use “Copy JSON instead”.",
      ok
    );
  }

  function copyText(text, done, failed) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, failed);
      return;
    }

    failed();
  }

  function updateCounts() {
    form.querySelectorAll("[data-count-for]").forEach(function (node) {
      var field = document.getElementById(node.getAttribute("data-count-for"));
      node.textContent = field ? String(field.value.length) : "0";
    });
  }

  function onSubmit(event) {
    event.preventDefault();

    var result = validate();

    if (!result.ok) {
      showErrors(result.errors);

      if (resultPanel) {
        resultPanel.hidden = true;
      }

      setMessage(msg, "The application was not created. Fix the highlighted fields first.");
      return;
    }

    clearErrors();
    lastJSON = JSON.stringify(buildApplication(result.data), null, 2) + "\n";
    lastFileName = makeFileName(result.data.projectName);

    var started = download(lastJSON, lastFileName);

    setMessage(
      msg,
      started
        ? "Application file created. Send it to a RedFCU staff member."
        : "Application file created in this browser. Copy the JSON instead.",
      true
    );

    showResult(started);
  }

  function onClear() {
    form.reset();
    clearErrors();
    closeMulti();
    updateMulti();
    setMessage(msg, "");
    setMessage(resultMsg, "");

    if (resultPanel) {
      resultPanel.hidden = true;
    }

    lastJSON = "";
    lastFileName = "";
    updateCounts();
    document.getElementById("applicant-name").focus();
  }

  function onDownloadAgain() {
    if (!lastJSON) {
      setMessage(resultMsg, "There is no application to download. Fill out the form first.");
      return;
    }

    var started = download(lastJSON, lastFileName);
    setMessage(
      resultMsg,
      started ? "Download started again." : "This browser cannot download files. Copy the JSON instead.",
      started
    );
  }

  function onCopy() {
    if (!lastJSON) {
      setMessage(resultMsg, "There is no application to copy. Fill out the form first.");
      return;
    }

    copyText(
      lastJSON,
      function () {
        setMessage(resultMsg, "JSON copied. Paste it into a message to staff, or save it as a .json file.", true);
      },
      function () {
        setMessage(resultMsg, "Copying is blocked in this browser. Download the file instead.");
      }
    );
  }

  form.addEventListener("submit", onSubmit);
  form.addEventListener("input", function (event) {
    updateCounts();

    var id = fieldIdFor(event);

    if (id) {
      clearFieldError(id);
    }

    var remaining = form.querySelectorAll("[data-error-for]:not(:empty)");

    if (!remaining.length && errorBox) {
      errorBox.hidden = true;
    }
  });

  form.addEventListener("change", function (event) {
    var id = fieldIdFor(event);

    if (id) {
      clearFieldError(id);
    }
  });

  if (multi && multiToggle && multiMenu) {
    multiToggle.addEventListener("click", function () {
      if (multiOpen()) {
        closeMulti();
      } else {
        openMulti();
      }
    });

    multiToggle.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openMulti(event.key === "ArrowUp" ? "last" : "first");
      } else if (event.key === "Escape" && multiOpen()) {
        event.preventDefault();
        closeMulti();
      } else if (event.key === "Tab" && event.shiftKey && multiOpen()) {
        closeMulti();
      }
    });

    multiMenu.addEventListener("change", function () {
      updateMulti();
    });

    multiMenu.addEventListener("keydown", function (event) {
      var target = event.target;
      var isInput =
        target && target.matches && target.matches('input[type="checkbox"]');
      var inputs = multiInputs();

      if (event.key === "Escape") {
        event.preventDefault();
        closeMulti();
        multiToggle.focus();
        return;
      }

      if (!isInput) {
        return;
      }

      if (event.key === "Tab") {
        var firstOption = inputs[0];
        var lastOption = inputs[inputs.length - 1];

        if (
          (!event.shiftKey && target === lastOption) ||
          (event.shiftKey && target === firstOption)
        ) {
          closeMulti();
        }
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveMultiFocus(target, 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        moveMultiFocus(target, -1);
      } else if (event.key === "Home") {
        event.preventDefault();
        var firstInput = inputs[0];

        if (firstInput) {
          firstInput.focus();
        }
      } else if (event.key === "End") {
        event.preventDefault();
        var lastInput = inputs[inputs.length - 1];

        if (lastInput) {
          lastInput.focus();
        }
      }
    });

    /* Only presses outside the control close it. A click on an option row
       never does, whether it lands on the checkbox, its text, or the padding. */
    document.addEventListener(
      "mousedown",
      function (event) {
        if (multiOpen() && !multi.contains(event.target)) {
          closeMulti();
        }
      },
      true
    );

    document.addEventListener(
      "click",
      function (event) {
        if (multiOpen() && !multi.contains(event.target)) {
          closeMulti();
        }
      },
      true
    );
  }

  var clearButton = document.querySelector("[data-apply-clear]");
  var againButton = document.querySelector("[data-apply-again]");
  var copyButton = document.querySelector("[data-apply-copy]");

  if (clearButton) {
    clearButton.addEventListener("click", onClear);
  }

  if (againButton) {
    againButton.addEventListener("click", onDownloadAgain);
  }

  if (copyButton) {
    copyButton.addEventListener("click", onCopy);
  }

  updateCounts();
  updateMulti();
})();
