/*
 * RedFCU website - FAQ search, topic filters, and deep links.
 *
 * Filters the questions already in the page and opens a question when its
 * anchor is opened directly. No dependencies, no tracking, no requests.
 */
(function () {
  "use strict";

  var tools = document.querySelector(".faq-tools");
  var prose = document.querySelector(".page-body .prose");
  if (!tools || !prose) {
    return;
  }

  var searchInput = tools.querySelector("[data-faq-search]");
  var clearButton = tools.querySelector("[data-faq-clear]");
  var resetButton = tools.querySelector("[data-faq-reset]");
  var form = tools.querySelector("[data-faq-form]");
  var statusNode = tools.querySelector("[data-faq-status]");
  var emptyNode = tools.querySelector("[data-faq-empty]");
  var chips = Array.prototype.slice.call(tools.querySelectorAll("[data-faq-topic]"));
  var groups = Array.prototype.slice.call(prose.querySelectorAll("[data-faq-group]"));
  var items = Array.prototype.slice.call(prose.querySelectorAll(".faq-item"));
  var total = items.length;

  var activeTopic = "all";

  function questionText(item) {
    var summary = item.querySelector("summary");
    return summary ? summary.textContent.trim() : "";
  }

  function groupLabel(group) {
    var heading = group.querySelector("h2");
    return heading ? heading.textContent.trim() : "";
  }

  function tokensFor(query) {
    return String(query || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(function (token) {
        return token.length > 0;
      });
  }

  function haystackFor(item) {
    var summary = item.querySelector("summary");
    var answer = item.querySelector(".faq-answer");
    var group = item.closest("[data-faq-group]");
    return [
      summary ? summary.textContent : "",
      answer ? answer.textContent : "",
      group ? groupLabel(group) : ""
    ]
      .join(" ")
      .toLowerCase();
  }

  /* Cache searchable text once. */
  items.forEach(function (item) {
    item.setAttribute("data-faq-text", haystackFor(item));
  });

  function setTopic(topic) {
    activeTopic = topic || "all";
    chips.forEach(function (chip) {
      var selected = chip.getAttribute("data-faq-topic") === activeTopic;
      chip.classList.toggle("is-active", selected);
      chip.setAttribute("aria-pressed", selected ? "true" : "false");
    });
  }

  function applyFilters() {
    var query = searchInput ? searchInput.value.trim() : "";
    var tokens = tokensFor(query);
    var visible = 0;
    var topicName = "all topics";

    groups.forEach(function (group) {
      var groupMatchesTopic =
        activeTopic === "all" || group.getAttribute("data-faq-group") === activeTopic;
      var groupVisible = 0;

      if (groupMatchesTopic && activeTopic !== "all") {
        topicName = groupLabel(group).toLowerCase();
      }

      Array.prototype.forEach.call(group.querySelectorAll(".faq-item"), function (item) {
        var text = item.getAttribute("data-faq-text") || "";
        var matchesQuery =
          tokens.length === 0 ||
          tokens.every(function (token) {
            return text.indexOf(token) !== -1;
          });
        var show = groupMatchesTopic && matchesQuery;

        item.hidden = !show;
        if (show) {
          groupVisible += 1;
        }
      });

      group.hidden = groupVisible === 0;
      visible += groupVisible;
    });

    if (emptyNode) {
      emptyNode.hidden = visible !== 0;
    }

    if (statusNode) {
      if (visible === 0) {
        statusNode.textContent =
          "No questions match" + (query ? ' "' + query + '"' : "") + ".";
      } else if (tokens.length === 0 && activeTopic === "all") {
        statusNode.textContent = "Showing all " + total + " questions.";
      } else {
        statusNode.textContent =
          "Showing " +
          visible +
          " of " +
          total +
          " questions" +
          (query && tokens.length ? ' matching "' + query + '"' : "") +
          (activeTopic !== "all" ? " in " + topicName : "") +
          ".";
      }
    }
  }

  function resetAll() {
    if (searchInput) {
      searchInput.value = "";
    }
    setTopic("all");
    applyFilters();
  }

  /* Add a visible direct-link anchor to every answer. */
  items.forEach(function (item) {
    var id = item.id;
    if (!id) {
      return;
    }
    var answer = item.querySelector(".faq-answer");
    if (!answer || answer.querySelector(".faq-direct-link")) {
      return;
    }

    var row = document.createElement("p");
    row.className = "faq-direct-row";
    var link = document.createElement("a");
    link.className = "faq-direct-link";
    link.href = "#" + id;
    link.textContent = "Direct link to this question";
    link.setAttribute("aria-label", "Direct link to: " + questionText(item));
    row.appendChild(link);
    answer.appendChild(row);
  });

  function openFromHash() {
    var hash = window.location.hash ? window.location.hash.slice(1) : "";
    if (!hash) {
      return;
    }

    var target;
    try {
      target = document.getElementById(decodeURIComponent(hash));
    } catch (error) {
      target = document.getElementById(hash);
    }

    if (!target || !target.classList.contains("faq-item")) {
      return;
    }

    /* A direct link should always reveal its question, even after filtering. */
    if (target.hidden) {
      resetAll();
    }

    target.open = true;
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      applyFilters();
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      setTopic(chip.getAttribute("data-faq-topic"));
      applyFilters();
    });
  });

  if (clearButton) {
    clearButton.addEventListener("click", function () {
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      applyFilters();
    });
  }

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      resetAll();
      if (searchInput) {
        searchInput.focus();
      }
    });
  }

  prose.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest(".faq-direct-link") : null;
    if (!link) {
      return;
    }

    var item = link.closest(".faq-item");
    if (item) {
      item.open = true;
    }
  });

  window.addEventListener("hashchange", openFromHash);

  applyFilters();
  openFromHash();
})();
