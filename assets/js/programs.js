/*
 * RedFCU website - program chooser.
 *
 * Matches one stated goal to a RedFCU program and shows that program's
 * status, requirement count, and card link. Planned and closed programs are
 * never given an application route. No dependencies, no tracking.
 */
(function () {
  "use strict";

  var root = document.querySelector("[data-program-chooser]");
  if (!root) {
    return;
  }

  var select = root.querySelector("[data-program-need]");
  var result = root.querySelector("[data-program-result]");
  var clear = root.querySelector("[data-program-clear]");

  var PROGRAMS = {
    creator: {
      name: "RedFCU Verified Creator",
      id: "verified-creator",
      status: "open",
      requirements: 7,
      apply: "creator-apply.html",
      summary: "For an individual, team, studio, or organization that owns or represents a project and wants RedFCU to review that connection.",
      next: "You can start the Verified Creator application. It builds a JSON file in your browser for you to send to staff for manual review."
    },
    project: {
      name: "RedFCU Verified Project",
      id: "verified-project",
      status: "open",
      requirements: 8,
      apply: "project-apply.html",
      summary: "For a specific project, app, or product whose authenticity and control by its creator or representative you want reviewed.",
      next: "You can start the Verified Project application. It builds a JSON file in your browser for you to send to staff for manual review."
    },
    community: {
      name: "RedFCU Verified Community",
      id: "verified-community",
      status: "open",
      requirements: 8,
      apply: "community-apply.html",
      summary: "For an online community or server on Discord, X, Yapin, Reddit, YouTube, Facebook, or another supported platform.",
      next: "You can start the Verified Community application. It builds a JSON file in your browser for you to send to staff for manual review."
    },
    protected: {
      name: "RedFCU Protected",
      id: "protected",
      status: "planned",
      requirements: 9,
      summary: "For a verified creator or project that wants to organize supporting ownership records and documentation for disputes.",
      next: "This program is planned, not open. There is no application form or email route yet. Planned requirements may change before it opens."
    },
    copyright: {
      name: "RedFCU Copyright Assistance",
      id: "copyright-assistance",
      status: "planned",
      requirements: 9,
      summary: "For a creator whose work has been copied, redistributed, impersonated, or misused and who wants informational and administrative help.",
      next: "This program is planned, not open. There is no application form or email route yet. It is not legal advice or legal representation."
    },
    hosting: {
      name: "RedFCU Community Hosting",
      id: "community-hosting",
      status: "closed",
      requirements: 9,
      summary: "For an approved Discord bot, software project, or community project that may later be hosted by RedFCU.",
      next: "This program is closed until further notice. No applications are being accepted and there is no form or email route. The program information page has the planned requirements."
    },
    recommended: {
      name: "RedFCU Recommended",
      id: "recommended",
      status: "planned",
      requirements: 9,
      summary: "For a project with active RedFCU Verified Project status that may later be reviewed for RedFCU's internal recommendation designation.",
      next: "This program is planned, not open. There is no application form or email route yet. A recommendation is not a certification or guarantee of quality."
    },
    bot: {
      name: "RedFCU Verified Bot",
      id: "verified-bot",
      status: "open",
      requirements: 9,
      apply: "bot-apply.html",
      summary: "For the owner or authorized developer of a public Discord bot or another supported bot.",
      next: "You can start the Verified Bot application. It builds a JSON file in your browser for you to send to staff for manual review."
    },
    "open-source": {
      name: "RedFCU Open Source Help",
      id: "open-source-help",
      status: "planned",
      requirements: 9,
      summary: "For a maintainer of a public open-source project who wants help organizing documentation, license and attribution files, and a security reporting route.",
      next: "This program is planned, not open. There is no application form or email route yet. It is informational and administrative help only."
    },
    security: {
      name: "RedFCU Security Review",
      id: "security-review",
      status: "planned",
      requirements: 8,
      summary: "For a project owner who wants a manual review of source code, configuration, and dependencies for common safety, privacy, and permission risks.",
      next: "This program is planned, not open. There is no application form or email route yet. It would not be a security certification or penetration test."
    },
    asset: {
      name: "RedFCU Verified Asset",
      id: "verified-asset",
      status: "planned",
      requirements: 10,
      summary: "For a creator or team that publishes a digital asset, template, model, texture, audio pack, shader, or Unity package and wants its listing and authorship reviewed.",
      next: "This program is planned, not open. There is no application form or email route yet. Planned requirements may change before it opens."
    },
    repository: {
      name: "RedFCU Verified Repository",
      id: "verified-repository",
      status: "planned",
      requirements: 9,
      summary: "For a maintainer of a public source code repository who wants RedFCU to review repository control and public project details.",
      next: "This program is planned, not open. There is no application form or email route yet. It would not be a code audit or security review."
    },
    mod: {
      name: "RedFCU Verified Mod",
      id: "verified-mod",
      status: "planned",
      requirements: 10,
      summary: "For the developer of a public game mod or extension who wants RedFCU to review its authorship and stated purpose.",
      next: "This program is planned, not open. There is no application form or email route yet. It does not imply endorsement by a game's publisher or platform."
    },
    tutorial: {
      name: "RedFCU Verified Tutorial",
      id: "verified-tutorial",
      status: "planned",
      requirements: 9,
      summary: "For the creator of a public tutorial, guide, or video resource who wants RedFCU to verify authorship and the public topic.",
      next: "This program is planned, not open. There is no application form or email route yet. It is not an accreditation or a guarantee that content is current."
    },
    "early-access": {
      name: "RedFCU Early Access",
      id: "early-access",
      status: "closed",
      requirements: 8,
      summary: "For people who want to try upcoming RedFCU test builds before public release and send bug reports or feedback.",
      next: "This program is closed until further notice. No applications are being accepted and there is no form or email route. The program information page has the planned requirements."
    },
    events: {
      name: "RedFCU Community Events",
      id: "community-events",
      status: "closed",
      requirements: 9,
      summary: "For a community organizer who wants organizational and informational help with a public event, workshop, or showcase.",
      next: "This program is closed until further notice. No applications are being accepted and there is no form or email route. The program information page has the planned requirements."
    },
    accessibility: {
      name: "RedFCU Accessibility Review",
      id: "accessibility-review",
      status: "closed",
      requirements: 9,
      summary: "For a project owner or maintainer who wants a manual review of accessibility barriers in a public website, tool, or documentation set.",
      next: "This program is closed until further notice. No applications are being accepted and there is no form or email route. The program information page has the planned requirements."
    },
    localization: {
      name: "RedFCU Localization Help",
      id: "localization-help",
      status: "closed",
      requirements: 9,
      summary: "For a project maintainer or translation coordinator who wants help organizing public documentation translations.",
      next: "This program is closed until further notice. No applications are being accepted and there is no form or email route. The program information page has the planned requirements."
    },
    moderation: {
      name: "RedFCU Community Moderation Help",
      id: "moderation-help",
      status: "closed",
      requirements: 9,
      summary: "For a community owner or moderator who wants informational guidance on rules, reporting routes, and moderation roles.",
      next: "This program is closed until further notice. No applications are being accepted and there is no form or email route. The program information page has the planned requirements."
    }
  };

  var STATUS_LABELS = {
    open: "Open for applications",
    planned: "Planned - not accepting applications",
    closed: "Closed until further notice"
  };

  function statusClass(status) {
    if (status === "open") {
      return "program-status program-status-open";
    }
    if (status === "closed") {
      return "program-status program-status-closed";
    }
    return "program-status";
  }

  function node(tag, className, text) {
    var element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  }

  function showPrompt() {
    result.textContent = "";
    result.appendChild(
      node(
        "p",
        "",
        "Choose an option to see the matching program, its status, and its requirements."
      )
    );
  }

  function render(key) {
    var program = PROGRAMS[key];

    if (!program) {
      showPrompt();
      return;
    }

    result.textContent = "";

    var panel = node("div", "chooser-result-card");
    var top = node("div", "chooser-result-top");

    top.appendChild(node("h3", "", program.name));
    top.appendChild(node("p", statusClass(program.status), STATUS_LABELS[program.status]));
    panel.appendChild(top);

    panel.appendChild(node("p", "", program.summary));

    var meta = node("p", "chooser-result-meta");
    meta.appendChild(document.createTextNode("Requirements: "));
    var count = node("strong", "", String(program.requirements));
    meta.appendChild(count);
    meta.appendChild(
      document.createTextNode(
        program.status === "open"
          ? ". Status: open for applications."
          : program.status === "closed"
            ? ". Status: closed until further notice."
            : ". Status: planned; requirements may change."
      )
    );
    panel.appendChild(meta);

    panel.appendChild(node("p", "chooser-result-next", program.next));

    var actions = node("p", "btn-row");
    if (program.status === "open" && program.apply) {
      var apply = node("a", "btn btn-primary", "Start the application");
      apply.href = program.apply;
      actions.appendChild(apply);
    }
    var card = node(
      "a",
      "btn btn-secondary",
      program.status === "closed"
        ? "Read the program information page"
        : "Read the full card and requirements"
    );
    card.href = program.status === "closed" ? program.id + ".html" : "#" + program.id;
    actions.appendChild(card);
    panel.appendChild(actions);

    if (program.status !== "open") {
      var note = node(
        "p",
        "chooser-result-note",
        "This program has no application form or email route. Opening a program will be announced through the official RedFCU channels."
      );
      panel.appendChild(note);
    }

    result.appendChild(panel);
  }

  if (select) {
    select.addEventListener("change", function () {
      render(select.value);
    });
  }

  if (clear) {
    clear.addEventListener("click", function () {
      if (select) {
        select.value = "";
        select.focus();
      }
      showPrompt();
    });
  }
})();
