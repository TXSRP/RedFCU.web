/*
 * RedFCU website - Blacklist appeal form.
 *
 * The form sends nothing. It validates the answers in this browser, builds a
 * JSON file, and offers it as a download or for copying. The listed person
 * then emails that file to RedFCU staff themselves. The staff-side reader
 * lives in staff.js.
 */
(function () {
  "use strict";

  var form = document.querySelector("[data-appeal-form]");

  if (!form) {
    return;
  }

  var MAIL_TO = "appeals-programs@red-federal-code-union.com";
  var resultPanel = document.querySelector("[data-appeal-result]");
  var errorBox = document.querySelector("[data-appeal-errors]");
  var errorCount = document.querySelector("[data-appeal-error-count]");
  var errorList = document.querySelector("[data-appeal-error-list]");
  var msg = document.querySelector("[data-appeal-msg]");
  var resultMsg = document.querySelector("[data-appeal-result-msg]");
  var fileNameOut = document.querySelector("[data-appeal-file]");
  var mailLink = document.querySelector("[data-appeal-mail]");

  var lastJSON = "";
  var lastFileName = "";
  var lastData = null;

  var MAX = {
    listedName: 80,
    currentName: 80,
    replyEmail: 254,
    reason: 3000,
    evidence: 2000,
    evidenceLine: 300
  };

  var MAX_EVIDENCE_LINKS = 10;

  var REQUIRED_CHECKS = [
    "confirmAccurate",
    "confirmPublicInfo",
    "confirmDecision",
    "confirmSendByEmail"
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

  function checked(name) {
    var node = form.querySelector('input[name="' + name + '"]');
    return Boolean(node && node.checked);
  }

  function collapse(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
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

  function isEmailAddress(text) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
  }

  function privateInfoKind(text) {
    if (/\b\d{3}-\d{2}-\d{4}\b/.test(text)) {
      return "a Social Security number";
    }

    if (/\b(?:\d{1,3}\.){3}\d{1,3}\b/.test(text)) {
      return "an IP address";
    }

    var pattern = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]\d{3,4}[\s.-]\d{3,4}\b/g;
    var match;

    while ((match = pattern.exec(text))) {
      var candidate = match[0];

      if (!/[().\-\s]/.test(candidate)) {
        continue;
      }

      var digits = candidate.replace(/\D/g, "");

      if (digits.length >= 10 && digits.length <= 15) {
        return "a phone number or identification number";
      }
    }

    return "";
  }

  function evidenceLines() {
    var raw = value("appeal-evidence");

    if (!raw) {
      return [];
    }

    return raw
      .split(/\r?\n/)
      .map(function (line) {
        return line.trim();
      })
      .filter(function (line) {
        return Boolean(line);
      });
  }

  function validate() {
    var errors = [];
    var listingType = value("appeal-type");
    var listedName = collapse(value("appeal-listed-name"));
    var currentName = collapse(value("appeal-current-name"));
    var replyEmail = value("appeal-reply-email");
    var reason = value("appeal-reason");
    var evidenceRaw = value("appeal-evidence");
    var lines = evidenceLines();
    var privateKind;

    if (listingType !== "user" && listingType !== "company") {
      errors.push({
        id: "appeal-type",
        text: "Choose whether the listing is for a user or a company."
      });
    }

    if (!listedName) {
      errors.push({
        id: "appeal-listed-name",
        text: "Enter the public username or company name from the listing."
      });
    } else if (listedName.length > MAX.listedName) {
      errors.push({
        id: "appeal-listed-name",
        text: "Keep the listed public name to " + MAX.listedName + " characters or fewer."
      });
    }

    if (currentName.length > MAX.currentName) {
      errors.push({
        id: "appeal-current-name",
        text: "Keep the current public name to " + MAX.currentName + " characters or fewer."
      });
    }

    if (replyEmail) {
      if (replyEmail.length > MAX.replyEmail) {
        errors.push({
          id: "appeal-reply-email",
          text: "Keep the reply email to " + MAX.replyEmail + " characters or fewer."
        });
      } else if (!isEmailAddress(replyEmail)) {
        errors.push({
          id: "appeal-reply-email",
          text: "Enter a valid email address, or leave this blank to use the address you send from."
        });
      }
    }

    if (!reason) {
      errors.push({
        id: "appeal-reason",
        text: "Explain why staff should review the listing."
      });
    } else if (reason.length < 20) {
      errors.push({
        id: "appeal-reason",
        text: "Add a little more detail, at least 20 characters."
      });
    } else if (reason.length > MAX.reason) {
      errors.push({
        id: "appeal-reason",
        text: "Keep the appeal reason to " + MAX.reason + " characters or fewer."
      });
    } else {
      privateKind = privateInfoKind(reason);

      if (privateKind) {
        errors.push({
          id: "appeal-reason",
          text: "Remove what looks like " + privateKind + ". Staff never need that information."
        });
      }
    }

    if (evidenceRaw.length > MAX.evidence) {
      errors.push({
        id: "appeal-evidence",
        text: "Keep the evidence links to " + MAX.evidence + " characters or fewer."
      });
    } else if (lines.length > MAX_EVIDENCE_LINKS) {
      errors.push({
        id: "appeal-evidence",
        text: "Add no more than ten public links."
      });
    } else {
      for (var i = 0; i < lines.length; i += 1) {
        if (lines[i].length > MAX.evidenceLine || !isHttpsUrl(lines[i])) {
          errors.push({
            id: "appeal-evidence",
            text: "Add one public link per line, each starting with https:// and with no spaces."
          });
          break;
        }
      }
    }

    for (var c = 0; c < REQUIRED_CHECKS.length; c += 1) {
      if (!checked(REQUIRED_CHECKS[c])) {
        errors.push({
          id: "appeal-confirmations-field",
          text: "All four confirmations are required."
        });
        break;
      }
    }

    return {
      ok: errors.length === 0,
      errors: errors,
      data: {
        listingType: listingType,
        listedName: listedName,
        currentName: currentName,
        replyEmail: replyEmail,
        reason: reason,
        evidence: lines
      }
    };
  }

  function errorNode(id) {
    return document.querySelector('[data-error-for="' + id + '"]');
  }

  function fieldNode(id) {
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

  function fieldLabel(id) {
    var labels = {
      "appeal-type": "Listing type",
      "appeal-listed-name": "Listed public name",
      "appeal-current-name": "Current public name",
      "appeal-reply-email": "Reply email",
      "appeal-reason": "Appeal reason",
      "appeal-evidence": "Public evidence links",
      "appeal-confirmations-field": "Confirmations"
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

    field.focus();

    var first = field.querySelector("input, select, textarea");

    if (first && document.activeElement !== first) {
      first.focus();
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

    return out || "appeal";
  }

  function buildAppeal(data) {
    var now = new Date();

    return {
      type: "redfcu.blacklist-appeal",
      version: 1,
      created: now.toISOString(),
      note: "Unsigned self-reported blacklist appeal. RedFCU staff must confirm the sender and check the public evidence before changing a listing.",
      appeal: {
        listingType: data.listingType,
        listedName: data.listedName,
        currentName: data.currentName,
        replyEmail: data.replyEmail,
        reason: data.reason,
        evidence: data.evidence
      },
      confirmations: {
        accurate: checked("confirmAccurate"),
        publicInfo: checked("confirmPublicInfo"),
        mayDecline: checked("confirmDecision"),
        sendByEmail: checked("confirmSendByEmail")
      }
    };
  }

  function makeFileName(listedName) {
    var now = new Date();
    var stamp =
      now.getUTCFullYear() +
      pad(now.getUTCMonth() + 1, 2) +
      pad(now.getUTCDate(), 2);

    return "redfcu-blacklist-appeal-" + slug(listedName) + "-" + stamp + ".json";
  }

  function buildMailto(data, fileName) {
    var typeLabel = data.listingType === "company" ? "Company" : "User";
    var subject = "RedFCU blacklist appeal - " + data.listedName;
    var lines = [
      "Hello RedFCU staff,",
      "",
      "I am appealing a blacklist listing.",
      "",
      "Listing type: " + typeLabel,
      "Listed public name: " + data.listedName
    ];

    if (data.currentName) {
      lines.push("Current public name: " + data.currentName);
    }

    if (data.replyEmail) {
      lines.push("Reply email: " + data.replyEmail);
    }

    lines.push(
      "Appeal file: " + fileName + " (attached)",
      "",
      "I built this appeal on the RedFCU Blacklist page. The JSON file is attached to this email. If the attachment is missing, I will paste the JSON into this email instead.",
      "",
      "No RedFCU Discord or Yapin ticket has been opened about this listing. This is my only appeal email, and I understand that emailing after opening a ticket or emailing more than once will be denied.",
      "",
      "Thank you."
    );

    return (
      "mailto:" +
      MAIL_TO +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(lines.join("\n"))
    );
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

    if (mailLink && lastData) {
      mailLink.setAttribute("href", buildMailto(lastData, lastFileName));
    }

    resultPanel.hidden = false;
    resultPanel.focus();
    setMessage(
      resultMsg,
      ok
        ? "Download started. If no file appears, use \u201cCopy JSON instead\u201d."
        : "This browser cannot download files from a page. Use \u201cCopy JSON instead\u201d.",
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

      setMessage(msg, "The appeal file was not created. Fix the highlighted fields first.");
      return;
    }

    clearErrors();
    lastData = result.data;
    lastJSON = JSON.stringify(buildAppeal(result.data), null, 2) + "\n";
    lastFileName = makeFileName(result.data.listedName);

    var started = download(lastJSON, lastFileName);

    setMessage(
      msg,
      started
        ? "Appeal file created. Email it once to appeals-programs@red-federal-code-union.com with the file attached. Do not open a Discord or Yapin ticket or send a second email."
        : "Appeal file created in this browser. Copy the JSON instead and email it once to appeals-programs@red-federal-code-union.com. Do not open a Discord or Yapin ticket or send a second email.",
      true
    );

    showResult(started);
  }

  function onClear() {
    form.reset();
    clearErrors();
    setMessage(msg, "");
    setMessage(resultMsg, "");

    if (resultPanel) {
      resultPanel.hidden = true;
    }

    if (mailLink) {
      mailLink.setAttribute("href", "mailto:" + MAIL_TO);
    }

    lastJSON = "";
    lastFileName = "";
    lastData = null;
    updateCounts();

    var nameField = document.getElementById("appeal-listed-name");

    if (nameField) {
      nameField.focus();
    }
  }

  function onDownloadAgain() {
    if (!lastJSON) {
      setMessage(resultMsg, "There is no appeal to download. Fill out the form first.");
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
      setMessage(resultMsg, "There is no appeal to copy. Fill out the form first.");
      return;
    }

    copyText(
      lastJSON,
      function () {
        setMessage(
          resultMsg,
          "JSON copied. Paste it into one email to appeals-programs@red-federal-code-union.com, or save it as a .json file and attach it. Do not open a Discord or Yapin ticket or send a second email.",
          true
        );
      },
      function () {
        setMessage(resultMsg, "Copying is blocked in this browser. Download the file instead.");
      }
    );
  }

  function prefillFromCard(event) {
    var trigger = event.target.closest ? event.target.closest("[data-appeal-prefill]") : null;

    if (!trigger) {
      return;
    }

    var type = trigger.getAttribute("data-appeal-prefill-type") || "";
    var name = trigger.getAttribute("data-appeal-prefill-name") || "";

    if (type === "user" || type === "company") {
      var typeField = document.getElementById("appeal-type");

      if (typeField) {
        typeField.value = type;
        clearFieldError("appeal-type");
      }
    }

    if (name) {
      var nameField = document.getElementById("appeal-listed-name");

      if (nameField) {
        nameField.value = name;
        clearFieldError("appeal-listed-name");
      }
    }

    if (resultPanel) {
      resultPanel.hidden = true;
    }

    setMessage(resultMsg, "");
    lastJSON = "";
    lastFileName = "";
    lastData = null;

    var section = document.getElementById("appeal");

    if (section && section.scrollIntoView) {
      section.scrollIntoView({ block: "start" });
    }

    var reason = document.getElementById("appeal-reason");

    if (reason) {
      try {
        reason.focus({ preventScroll: true });
      } catch (error) {
        reason.focus();
      }
    }

    setMessage(msg, "Listing details filled in from the card. Add the reason for your appeal.", true);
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

  var clearButton = document.querySelector("[data-appeal-clear]");
  var againButton = document.querySelector("[data-appeal-again]");
  var copyButton = document.querySelector("[data-appeal-copy]");

  if (clearButton) {
    clearButton.addEventListener("click", onClear);
  }

  if (againButton) {
    againButton.addEventListener("click", onDownloadAgain);
  }

  if (copyButton) {
    copyButton.addEventListener("click", onCopy);
  }

  document.addEventListener("click", prefillFromCard);

  updateCounts();
})();
