/*
 * RedFCU website - emoji library.
 *
 * Reads the emoji symbols from this page, then handles search, category
 * filtering, SVG and PNG downloads, clipboard copies, and store-only ZIP
 * archives. No dependencies, no tracking, no network requests.
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var PNG_SIZE = 256;
  var BRAND_BLUE = "#78a1ff";

  var library = document.querySelector(".emoji-library");
  if (!library) {
    return;
  }

  var searchInput = library.querySelector("[data-emoji-search]");
  var countNode = library.querySelector("[data-emoji-count]");
  var statusNode = library.querySelector("[data-emoji-status]");
  var filterStatusNode = library.querySelector("[data-emoji-filter-status]");
  var emptyNode = library.querySelector("[data-emoji-empty]");
  var chips = Array.prototype.slice.call(library.querySelectorAll("[data-filter]"));
  var sections = Array.prototype.slice.call(library.querySelectorAll("[data-emoji-section]"));
  var cards = Array.prototype.slice.call(library.querySelectorAll("[data-emoji]"));
  var bulkButtons = Array.prototype.slice.call(library.querySelectorAll("[data-emoji-download-all]"));
  var selectedButtons = Array.prototype.slice.call(library.querySelectorAll("[data-emoji-download-selected]"));
  var selectedCountNode = library.querySelector("[data-emoji-selected-count]");
  var selectVisibleButton = library.querySelector("[data-emoji-select-visible]");
  var clearSelectionButton = library.querySelector("[data-emoji-clear-selection]");

  var activeFilter = "all";
  var statusTimer = 0;
  var selection = [];

  sections.forEach(function (section) {
    section.setAttribute("data-total", String(section.querySelectorAll("[data-emoji]").length));
  });

  function setStatus(message, isError) {
    if (!statusNode) {
      return;
    }

    window.clearTimeout(statusTimer);
    statusNode.textContent = message;
    statusNode.classList.toggle("is-error", Boolean(isError));

    if (message) {
      statusTimer = window.setTimeout(function () {
        statusNode.textContent = "";
        statusNode.classList.remove("is-error");
      }, 7000);
    }
  }

  function escapeXml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function serializeEmoji(name, label) {
    var symbol = document.getElementById("e-" + name);
    if (!symbol) {
      throw new Error("Unknown emoji: " + name);
    }

    var markup = symbol.innerHTML.replace(/currentColor/g, BRAND_BLUE);
    return (
      '<svg xmlns="' + SVG_NS + '" viewBox="0 0 24 24" width="' + PNG_SIZE + '" height="' + PNG_SIZE + '" role="img" aria-label="' + escapeXml(label || name) + '">' +
      markup +
      "</svg>"
    );
  }

  function saveBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.rel = "noopener";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 5000);
  }

  function saveText(text, filename, type) {
    saveBlob(new Blob([text], { type: type }), filename);
  }

  function rasterize(name, label) {
    return new Promise(function (resolve, reject) {
      var svg = serializeEmoji(name, label);
      var image = new Image();
      image.decoding = "async";

      image.onload = function () {
        try {
          var canvas = document.createElement("canvas");
          canvas.width = PNG_SIZE;
          canvas.height = PNG_SIZE;
          var context = canvas.getContext("2d");
          if (!context) {
            throw new Error("Canvas is unavailable");
          }

          context.clearRect(0, 0, PNG_SIZE, PNG_SIZE);
          context.drawImage(image, 0, 0, PNG_SIZE, PNG_SIZE);

          canvas.toBlob(function (png) {
            if (!png) {
              reject(new Error("PNG encoding failed"));
              return;
            }

            png.arrayBuffer().then(function (buffer) {
              resolve(new Uint8Array(buffer));
            }).catch(reject);
          }, "image/png");
        } catch (error) {
          reject(error);
        }
      };

      image.onerror = function () {
        reject(new Error("Could not render " + name));
      };

      image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return Promise.race([
        navigator.clipboard.writeText(text).then(function () {
          return true;
        }).catch(function () {
          return false;
        }),
        new Promise(function (resolve) {
          window.setTimeout(function () {
            resolve(false);
          }, 1500);
        })
      ]).then(function (copied) {
        return copied ? true : legacyCopy(text);
      });
    }

    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.appendChild(area);
    area.select();

    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    area.remove();
    return copied;
  }

  function markDone(button) {
    button.classList.add("is-done");
    window.setTimeout(function () {
      button.classList.remove("is-done");
    }, 1400);
  }

  function cardName(card) {
    var heading = card.querySelector("h3");
    return heading ? heading.textContent.trim() : card.getAttribute("data-emoji");
  }

  function handleSingle(button, card) {
    var name = card.getAttribute("data-emoji");
    var label = cardName(card);
    var action = button.hasAttribute("data-emoji-svg")
      ? "svg"
      : button.hasAttribute("data-emoji-png")
        ? "png"
        : "copy";

    if (action === "svg") {
      saveText(serializeEmoji(name, label), "redfcu-emoji-" + name + ".svg", "image/svg+xml");
      setStatus("Saved redfcu-emoji-" + name + ".svg.");
      markDone(button);
      return;
    }

    if (action === "png") {
      button.disabled = true;
      rasterize(name, label).then(function (bytes) {
        saveBlob(new Blob([bytes], { type: "image/png" }), "redfcu-emoji-" + name + ".png");
        setStatus("Saved redfcu-emoji-" + name + ".png.");
        markDone(button);
      }).catch(function () {
        setStatus("Could not create that PNG. Try the SVG instead.", true);
      }).then(function () {
        button.disabled = false;
      });
      return;
    }

    copyText(serializeEmoji(name, label)).then(function (copied) {
      if (copied) {
        setStatus("Copied the SVG code for " + label + ".");
        markDone(button);
      } else {
        setStatus("Copying was blocked. Download the SVG instead.", true);
      }
    });
  }

  var CRC_TABLE = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n += 1) {
      var value = n;
      for (var k = 0; k < 8; k += 1) {
        value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
      }
      table[n] = value >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i += 1) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function buildZip(files) {
    var encoder = new TextEncoder();
    var now = new Date();
    var dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    var dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    var chunks = [];
    var central = [];
    var offset = 0;

    files.forEach(function (file) {
      var nameBytes = encoder.encode(file.name);
      var crc = crc32(file.data);
      var local = new Uint8Array(30 + nameBytes.length);
      var localView = new DataView(local.buffer);

      localView.setUint32(0, 0x04034b50, true);
      localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, dosTime, true);
      localView.setUint16(12, dosDate, true);
      localView.setUint32(14, crc, true);
      localView.setUint32(18, file.data.length, true);
      localView.setUint32(22, file.data.length, true);
      localView.setUint16(26, nameBytes.length, true);
      localView.setUint16(28, 0, true);
      local.set(nameBytes, 30);

      chunks.push(local, file.data);

      var entry = new Uint8Array(46 + nameBytes.length);
      var entryView = new DataView(entry.buffer);

      entryView.setUint32(0, 0x02014b50, true);
      entryView.setUint16(4, 20, true);
      entryView.setUint16(6, 20, true);
      entryView.setUint16(8, 0x0800, true);
      entryView.setUint16(10, 0, true);
      entryView.setUint16(12, dosTime, true);
      entryView.setUint16(14, dosDate, true);
      entryView.setUint32(16, crc, true);
      entryView.setUint32(20, file.data.length, true);
      entryView.setUint32(24, file.data.length, true);
      entryView.setUint16(28, nameBytes.length, true);
      entryView.setUint32(42, offset, true);
      entry.set(nameBytes, 46);

      central.push(entry);
      offset += local.length + file.data.length;
    });

    var centralSize = central.reduce(function (total, entry) {
      return total + entry.length;
    }, 0);

    var end = new Uint8Array(22);
    var endView = new DataView(end.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(8, files.length, true);
    endView.setUint16(10, files.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, offset, true);

    return new Blob(chunks.concat(central, [end]), { type: "application/zip" });
  }

  function runPool(items, limit, worker) {
    var results = new Array(items.length);
    var index = 0;
    var active = 0;
    var done = 0;

    return new Promise(function (resolve, reject) {
      function next() {
        if (done === items.length) {
          resolve(results);
          return;
        }

        while (active < limit && index < items.length) {
          (function (position) {
            active += 1;
            worker(items[position], position).then(function (value) {
              results[position] = value;
              active -= 1;
              done += 1;
              next();
            }, reject);
          })(index);
          index += 1;
        }
      }

      if (!items.length) {
        resolve(results);
        return;
      }

      next();
    });
  }

  function selectedCount() {
    return selection.reduce(function (total, entry) {
      return total + (entry.input.checked ? 1 : 0);
    }, 0);
  }

  function setBusy(busy) {
    bulkButtons.forEach(function (button) {
      button.disabled = busy;
    });
    selectedButtons.forEach(function (button) {
      button.disabled = busy || selectedCount() === 0;
    });
    if (selectVisibleButton) {
      selectVisibleButton.disabled = busy;
    }
    if (clearSelectionButton) {
      clearSelectionButton.disabled = busy;
    }
  }

  function updateSelection() {
    var count = selectedCount();
    if (selectedCountNode) {
      selectedCountNode.textContent = count + " selected";
    }
    setBusy(false);
  }

  function setCardSelected(entry, checked) {
    entry.input.checked = checked;
    entry.card.classList.toggle("is-selected", checked);
  }

  function selectShown() {
    var added = 0;
    selection.forEach(function (entry) {
      if (!entry.card.hidden && !entry.input.checked) {
        setCardSelected(entry, true);
        added += 1;
      }
    });
    updateSelection();
    setStatus(
      added === 0
        ? "Every shown emoji is already selected."
        : "Selected " + added + " more emoji" + (added === 1 ? "" : "s") + "."
    );
  }

  function clearSelection() {
    selection.forEach(function (entry) {
      setCardSelected(entry, false);
    });
    updateSelection();
    setStatus("Selection cleared.");
  }

  function packBlob(list, kind) {
    if (kind === "svg") {
      return new Promise(function (resolve) {
        var encoder = new TextEncoder();
        var svgFiles = list.map(function (card) {
          var name = card.getAttribute("data-emoji");
          return {
            name: "redfcu-emoji-" + name + ".svg",
            data: encoder.encode(serializeEmoji(name, cardName(card)))
          };
        });
        resolve({ blob: buildZip(svgFiles), count: svgFiles.length });
      });
    }

    var packed = 0;
    return runPool(list, 6, function (card) {
      var name = card.getAttribute("data-emoji");
      return rasterize(name, cardName(card)).then(function (bytes) {
        packed += 1;
        if (packed % 10 === 0 || packed === list.length) {
          setStatus("Packing PNG " + packed + " of " + list.length + "\u2026");
        }
        return {
          name: "redfcu-emoji-" + name + ".png",
          data: bytes
        };
      });
    }).then(function (files) {
      return { blob: buildZip(files), count: files.length };
    });
  }

  function downloadGroup(list, kind, filename) {
    var label = kind === "png" ? "PNG" : "SVG";

    setBusy(true);
    setStatus("Packing " + list.length + " " + label + " files. This can take a moment.");

    packBlob(list, kind).then(function (result) {
      saveBlob(result.blob, filename);
      setStatus("Saved " + filename + " with " + result.count + " files.");
    }).catch(function () {
      setStatus("Could not build the ZIP. Try downloading emojis one at a time.", true);
    }).then(function () {
      setBusy(false);
    });
  }

  function downloadAll(kind) {
    downloadGroup(
      cards,
      kind,
      kind === "png" ? "redfcu-emojis-png.zip" : "redfcu-emojis-svg.zip"
    );
  }

  function downloadSelected(kind) {
    var chosen = selection
      .filter(function (entry) {
        return entry.input.checked;
      })
      .map(function (entry) {
        return entry.card;
      });

    if (!chosen.length) {
      setStatus("Tick at least one emoji first, or use Select shown.", true);
      return;
    }

    downloadGroup(
      chosen,
      kind,
      kind === "png" ? "redfcu-emojis-selected-png.zip" : "redfcu-emojis-selected-svg.zip"
    );
  }

  function addSelectionBox(card) {
    var input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("data-emoji-select", "");
    input.value = card.getAttribute("data-emoji");
    input.setAttribute("aria-label", "Select " + cardName(card));

    var label = document.createElement("label");
    label.className = "emoji-select";
    label.appendChild(input);

    var mark = document.createElement("span");
    mark.className = "emoji-select-mark";
    mark.setAttribute("aria-hidden", "true");
    label.appendChild(mark);

    card.insertBefore(label, card.firstChild);

    var entry = { card: card, input: input };
    input.addEventListener("change", function () {
      card.classList.toggle("is-selected", input.checked);
      updateSelection();
      setStatus(
        input.checked
          ? cardName(card) + " selected. " + selectedCount() + " selected in total."
          : cardName(card) + " removed from the selection."
      );
    });

    selection.push(entry);
  }

  cards.forEach(addSelectionBox);
  updateSelection();

  function applyFilter() {
    var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var visible = 0;

    cards.forEach(function (card) {
      var section = card.closest("[data-emoji-section]");
      var sectionName = section ? section.getAttribute("data-emoji-section") : "";
      var sectionHeading = section ? section.querySelector("h2") : null;
      var haystack = [
        card.getAttribute("data-emoji"),
        card.getAttribute("data-keywords"),
        cardName(card),
        sectionHeading ? sectionHeading.textContent : ""
      ].join(" ").toLowerCase();
      var matchesCategory = activeFilter === "all" || sectionName === activeFilter;
      var matchesQuery = !query || haystack.indexOf(query) !== -1;
      var show = matchesCategory && matchesQuery;

      card.hidden = !show;
      if (show) {
        visible += 1;
      }
    });

    sections.forEach(function (section) {
      var shown = section.querySelectorAll("[data-emoji]:not([hidden])").length;
      var total = Number(section.getAttribute("data-total")) || 0;
      var count = section.querySelector("[data-emoji-section-count]");

      section.hidden = shown === 0;
      if (count) {
        count.textContent = shown === total
          ? total + (total === 1 ? " emoji" : " emojis")
          : shown + " of " + total + " emojis";
      }
    });

    if (countNode) {
      countNode.textContent = "Showing " + visible + " of " + cards.length + " emojis";
    }

    if (emptyNode) {
      emptyNode.hidden = visible !== 0;
    }

    if (filterStatusNode) {
      var categoryName = activeFilter === "all" ? "all categories" : activeFilter;
      filterStatusNode.textContent = visible === 0
        ? "No emojis match. " + cards.length + " emojis in the library."
        : visible + " emojis shown in " + categoryName + ".";
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      activeFilter = chip.getAttribute("data-filter") || "all";
      chips.forEach(function (other) {
        var selected = other === chip;
        other.classList.toggle("is-active", selected);
        other.setAttribute("aria-pressed", selected ? "true" : "false");
      });
      applyFilter();
    });
  });

  library.addEventListener("click", function (event) {
    var target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    var reset = target.closest("[data-emoji-reset]");
    if (reset) {
      if (searchInput) {
        searchInput.value = "";
      }
      activeFilter = "all";
      chips.forEach(function (chip) {
        var selected = chip.getAttribute("data-filter") === "all";
        chip.classList.toggle("is-active", selected);
        chip.setAttribute("aria-pressed", selected ? "true" : "false");
      });
      applyFilter();
      if (searchInput) {
        searchInput.focus();
      }
      return;
    }

    var selectVisible = target.closest("[data-emoji-select-visible]");
    if (selectVisible) {
      selectShown();
      return;
    }

    var clearSelectionBtn = target.closest("[data-emoji-clear-selection]");
    if (clearSelectionBtn) {
      clearSelection();
      return;
    }

    var selectedDownload = target.closest("[data-emoji-download-selected]");
    if (selectedDownload) {
      downloadSelected(
        selectedDownload.getAttribute("data-emoji-download-selected") === "png" ? "png" : "svg"
      );
      return;
    }

    var bulk = target.closest("[data-emoji-download-all]");
    if (bulk) {
      downloadAll(bulk.getAttribute("data-emoji-download-all") === "png" ? "png" : "svg");
      return;
    }

    var action = target.closest("[data-emoji-svg], [data-emoji-png], [data-emoji-copy]");
    if (!action) {
      return;
    }

    var card = action.closest("[data-emoji]");
    if (card) {
      handleSingle(action, card);
    }
  });

  applyFilter();
})();
