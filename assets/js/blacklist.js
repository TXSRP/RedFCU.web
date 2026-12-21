/*
 * RedFCU website - Blacklisted users and companies page.
 *
 * Reads assets/data/blacklist.json and renders the public list with search
 * and type filters. Entries are inserted with textContent only, so names and
 * reasons are always treated as plain text. Nothing is sent anywhere.
 */
(function () {
  "use strict";

  var DATA_PATH = "assets/data/blacklist.json";
  var MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  var app = document.querySelector("[data-blacklist-app]");

  if (!app) {
    return;
  }

  var toolbar = app.querySelector("[data-blacklist-toolbar]");
  var search = app.querySelector("[data-blacklist-search]");
  var filterButtons = app.querySelectorAll("[data-blacklist-filter]");
  var countNode = app.querySelector("[data-blacklist-count]");
  var loading = app.querySelector("[data-blacklist-loading]");
  var empty = app.querySelector("[data-blacklist-empty]");
  var error = app.querySelector("[data-blacklist-error]");
  var errorText = app.querySelector("[data-blacklist-error-text]");
  var retry = app.querySelector("[data-blacklist-retry]");
  var noResults = app.querySelector("[data-blacklist-noresults]");
  var resetButton = app.querySelector("[data-blacklist-reset]");
  var listNode = app.querySelector("[data-blacklist-list]");

  var entries = [];
  var activeFilter = "all";
  var query = "";

  function cleanText(value) {
    return String(value == null ? "" : value)
      .replace(/\r\n?/g, "\n")
      .trim();
  }

  function isRealDate(iso) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
    if (!match) {
      return false;
    }

    var year = parseInt(match[1], 10);
    var month = parseInt(match[2], 10);
    var day = parseInt(match[3], 10);
    var date = new Date(Date.UTC(year, month - 1, day));

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }

  function formatDate(iso) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
    if (!match) {
      return String(iso);
    }

    var month = MONTHS[parseInt(match[2], 10) - 1];
    if (!month) {
      return String(iso);
    }

    return parseInt(match[3], 10) + " " + month + " " + match[1];
  }

  function sanitiseEntries(data) {
    var source = data && Array.isArray(data.entries) ? data.entries : [];
    var out = [];

    for (var i = 0; i < source.length; i += 1) {
      var item = source[i];

      if (!item || typeof item !== "object") {
        continue;
      }

      var type = String(item.type || "").trim().toLowerCase();
      var name = cleanText(item.name).replace(/\s+/g, " ");
      var reason = cleanText(item.reason);
      var date = cleanText(item.date);

      if (type !== "user" && type !== "company") {
        continue;
      }

      if (!name || !reason || !isRealDate(date)) {
        continue;
      }

      out.push({
        type: type,
        name: name.slice(0, 80),
        reason: reason.slice(0, 1000),
        date: date
      });
    }

    return out;
  }

  function sortEntries(list) {
    return list.slice().sort(function (left, right) {
      if (left.date !== right.date) {
        return left.date < right.date ? 1 : -1;
      }

      var a = left.name.toLowerCase();
      var b = right.name.toLowerCase();

      if (a < b) {
        return -1;
      }

      return a > b ? 1 : 0;
    });
  }

  function filteredEntries() {
    var needle = query.trim().toLowerCase();

    return entries.filter(function (entry) {
      if (activeFilter !== "all" && entry.type !== activeFilter) {
        return false;
      }

      if (!needle) {
        return true;
      }

      return (
        entry.name.toLowerCase().indexOf(needle) !== -1 ||
        entry.reason.toLowerCase().indexOf(needle) !== -1
      );
    });
  }

  function hideStates() {
    loading.hidden = true;
    empty.hidden = true;
    error.hidden = true;
    noResults.hidden = true;
    toolbar.hidden = true;
    listNode.hidden = true;
    if (countNode) {
      countNode.textContent = "";
    }
  }

  function buildCard(entry) {
    var item = document.createElement("li");
    item.className = "blacklist-card";

    var top = document.createElement("div");
    top.className = "blacklist-card-top";

    var tag = document.createElement("span");
    tag.className = "blacklist-tag blacklist-tag-" + entry.type;
    tag.textContent = entry.type === "company" ? "Company" : "User";

    var date = document.createElement("time");
    date.className = "blacklist-date";
    date.setAttribute("datetime", entry.date);
    date.textContent = formatDate(entry.date);

    top.appendChild(tag);
    top.appendChild(date);

    var name = document.createElement("h3");
    name.className = "blacklist-name";
    name.textContent = entry.name;

    var label = document.createElement("p");
    label.className = "blacklist-reason-label";
    label.textContent = "Reason";

    var reason = document.createElement("p");
    reason.className = "blacklist-reason";
    reason.textContent = entry.reason;

    var appeal = document.createElement("button");
    appeal.type = "button";
    appeal.className = "btn btn-secondary blacklist-appeal-btn";
    appeal.setAttribute("data-appeal-prefill", "");
    appeal.setAttribute("data-appeal-prefill-type", entry.type);
    appeal.setAttribute("data-appeal-prefill-name", entry.name);
    appeal.setAttribute("aria-label", "Appeal the listing for " + entry.name);
    appeal.textContent = "Appeal this listing";

    item.appendChild(top);
    item.appendChild(name);
    item.appendChild(label);
    item.appendChild(reason);
    item.appendChild(appeal);

    return item;
  }

  function render() {
    var total = entries.length;
    var visible = sortEntries(filteredEntries());

    hideStates();
    listNode.textContent = "";

    if (total === 0) {
      empty.hidden = false;
      return;
    }

    toolbar.hidden = false;
    countNode.textContent =
      "Showing " +
      visible.length +
      " of " +
      total +
      (total === 1 ? " listing" : " listings");

    if (visible.length === 0) {
      noResults.hidden = false;
      return;
    }

    for (var i = 0; i < visible.length; i += 1) {
      listNode.appendChild(buildCard(visible[i]));
    }

    listNode.hidden = false;
  }

  function showError() {
    hideStates();

    if (errorText) {
      errorText.textContent =
        window.location.protocol === "file:"
          ? "Browsers block reading " +
            DATA_PATH +
            " from a page opened straight from disk (file://). Open the published site or serve the folder over HTTP to see the current list."
          : "The list could not be loaded from " +
            DATA_PATH +
            ". Check your connection and try again.";
    }

    error.hidden = false;
  }

  function load() {
    hideStates();
    loading.hidden = false;

    if (typeof window.fetch !== "function") {
      showError();
      return;
    }

    window
      .fetch(DATA_PATH, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        return response.json();
      })
      .then(function (data) {
        entries = sortEntries(sanitiseEntries(data));
        render();
      })
      .catch(function () {
        entries = [];
        showError();
      });
  }

  function setFilter(next) {
    activeFilter = next;

    for (var i = 0; i < filterButtons.length; i += 1) {
      var active = filterButtons[i].getAttribute("data-blacklist-filter") === next;
      filterButtons[i].classList.toggle("is-active", active);
      filterButtons[i].setAttribute("aria-pressed", active ? "true" : "false");
    }
  }

  if (search) {
    search.addEventListener("input", function () {
      query = search.value;
      render();
    });
  }

  for (var i = 0; i < filterButtons.length; i += 1) {
    filterButtons[i].addEventListener("click", function (event) {
      setFilter(event.currentTarget.getAttribute("data-blacklist-filter"));
      render();
    });
  }

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      if (search) {
        search.value = "";
      }

      query = "";
      setFilter("all");
      render();

      if (search) {
        search.focus();
      }
    });
  }

  if (retry) {
    retry.addEventListener("click", load);
  }

  load();
})();
