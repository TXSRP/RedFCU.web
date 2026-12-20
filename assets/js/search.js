/*
 * RedFCU website - site-wide search.
 *
 * Searches the embedded index in assets/js/search-index.js. Every query is
 * matched in the browser, so results work from file:// and nothing is sent
 * anywhere. No dependencies, no tracking, no network requests.
 */
(function () {
  "use strict";

  var form = document.querySelector("[data-search-form]");
  var input = document.querySelector("[data-search-input]");
  if (!form || !input) {
    return;
  }

  var resultsNode = document.querySelector("[data-search-results]");
  var statusNode = document.querySelector("[data-search-status]");
  var emptyNode = document.querySelector("[data-search-empty]");
  var suggestions = document.querySelector("[data-search-suggestions]");

  var index = Array.isArray(window.REDFCU_SEARCH_INDEX)
    ? window.REDFCU_SEARCH_INDEX
    : [];

  var MAX_RESULTS = 30;
  var DEFAULT_STATUS = "Type a word or phrase to search every RedFCU page.";

  function normalise(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function tokenise(query) {
    var cleaned = normalise(query);
    return cleaned ? cleaned.split(/\s+/) : [];
  }

  function countOccurrences(haystack, needle) {
    var count = 0;
    var start = 0;
    while (haystack.indexOf(needle, start) !== -1 && count < 6) {
      count += 1;
      start = haystack.indexOf(needle, start) + needle.length;
    }
    return count;
  }

  /* Pre-compute the lowercase fields once so typing stays instant. */
  var documents = index.map(function (entry) {
    return {
      entry: entry,
      title: normalise(entry.t),
      description: normalise(entry.d),
      meta: normalise([entry.c, entry.k].join(" ")),
      body: normalise(entry.x || entry.d || "")
    };
  });

  function scoreDocument(document, tokens, phrase) {
    var all = document.title + " " + document.description + " " + document.meta + " " + document.body;
    var score = 0;

    for (var i = 0; i < tokens.length; i += 1) {
      var token = tokens[i];
      if (all.indexOf(token) === -1) {
        return 0;
      }
      if (document.title.indexOf(token) !== -1) {
        score += 12;
      }
      if (document.description.indexOf(token) !== -1) {
        score += 4;
      }
      if (document.meta.indexOf(token) !== -1) {
        score += 2;
      }
      score += Math.min(countOccurrences(document.body, token), 4);
    }

    if (phrase) {
      if (document.title.indexOf(phrase) !== -1) {
        score += 18;
      } else if (document.description.indexOf(phrase) !== -1) {
        score += 8;
      } else if (document.body.indexOf(phrase) !== -1) {
        score += 5;
      }
    }

    /* Prefer shorter, more focused entries when scores tie. */
    if (document.body.length < 900) {
      score += 1;
    }

    return score;
  }

  function search(query) {
    var tokens = tokenise(query);
    if (!tokens.length) {
      return [];
    }

    var phrase = tokens.join(" ");
    var matches = [];

    documents.forEach(function (document) {
      var score = scoreDocument(document, tokens, phrase);
      if (score > 0) {
        matches.push({ document: document, score: score });
      }
    });

    matches.sort(function (a, b) {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.document.entry.t.localeCompare(b.document.entry.t);
    });

    return matches;
  }

  function clip(text, max) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= max) {
      return clean;
    }
    var cut = clean.slice(0, max);
    var lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim() + "\u2026";
  }

  function labelFor(entry) {
    if (entry.c === "Program") {
      return entry.k ? "Program - " + entry.k : "Program";
    }
    if (entry.c === "Page") {
      return entry.k ? "Page - " + entry.k : "Page";
    }
    return entry.c;
  }

  function render(results, query, tokens) {
    if (resultsNode) {
      resultsNode.textContent = "";
    }

    var total = results.length;
    var shown = results.slice(0, MAX_RESULTS);

    shown.forEach(function (match) {
      var entry = match.document.entry;
      var item = document.createElement("li");
      item.className = "search-result";

      var kicker = document.createElement("p");
      kicker.className = "search-result-kicker";
      kicker.textContent = labelFor(entry);
      item.appendChild(kicker);

      var heading = document.createElement("h3");
      var link = document.createElement("a");
      link.href = entry.u;
      link.textContent = entry.t;
      heading.appendChild(link);
      item.appendChild(heading);

      var snippet = document.createElement("p");
      snippet.className = "search-result-snippet";
      var description = entry.d || entry.x || "";
      /* If the description has no query word, show body context instead. */
      var lowered = normalise(description);
      var missing = tokens.some(function (token) {
        return lowered.indexOf(token) === -1;
      });
      if (missing && entry.x) {
        var bodyText = String(entry.x);
        var lowerBody = normalise(bodyText);
        var firstToken = tokens[0];
        var position = lowerBody.indexOf(firstToken);
        if (position !== -1) {
          var start = Math.max(0, position - 50);
          var excerpt = bodyText.slice(start, start + 190);
          description = (start > 0 ? "..." : "") + excerpt;
        }
      }
      snippet.textContent = clip(description, 190);
      item.appendChild(snippet);

      if (resultsNode) {
        resultsNode.appendChild(item);
      }
    });

    if (statusNode) {
      if (total === 0) {
        statusNode.textContent = 'No results for "' + query + '". Try a different word or check the spelling.';
      } else if (total > shown.length) {
        statusNode.textContent =
          'Showing the first ' + shown.length + " of " + total + ' results for "' + query + '".';
      } else {
        statusNode.textContent =
          "Showing " + total + " result" + (total === 1 ? "" : "s") + ' for "' + query + '".';
      }
    }

    if (emptyNode) {
      emptyNode.hidden = total !== 0;
    }
  }

  function reset() {
    if (resultsNode) {
      resultsNode.textContent = "";
    }
    if (emptyNode) {
      emptyNode.hidden = true;
    }
    if (statusNode) {
      statusNode.textContent = DEFAULT_STATUS;
    }
  }

  function syncAddress(query) {
    try {
      var next = query ? "?q=" + encodeURIComponent(query) : window.location.pathname;
      window.history.replaceState(null, "", next);
    } catch (error) {
      /* History edits can be blocked on file:// or embedded views. Search still works. */
    }
  }

  function run(query, updateAddress) {
    var trimmed = String(query || "").trim();
    var tokens = tokenise(trimmed);

    if (!tokens.length) {
      reset();
      if (updateAddress) {
        syncAddress("");
      }
      return;
    }

    var results = search(trimmed);
    render(results, trimmed, tokens);

    if (updateAddress) {
      syncAddress(trimmed);
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    run(input.value, true);
  });

  input.addEventListener("input", function () {
    run(input.value, true);
  });

  if (suggestions) {
    suggestions.addEventListener("click", function (event) {
      var button = event.target.closest ? event.target.closest("[data-search-try]") : null;
      if (!button) {
        return;
      }
      input.value = button.getAttribute("data-search-try") || "";
      run(input.value, true);
      input.focus();
      try {
        input.setSelectionRange(input.value.length, input.value.length);
      } catch (error) {
        /* Some input types do not support selection ranges. */
      }
    });
  }

  /* Support a shareable search.html?q=word link as well as plain visits. */
  var initial = "";
  try {
    initial = new URLSearchParams(window.location.search).get("q") || "";
  } catch (error) {
    initial = "";
  }

  if (initial) {
    input.value = initial;
    run(initial, false);
  } else {
    reset();
  }
})();
