const USERS = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@app.com",
    password: "admin123",
    role: "Admin",
    status: "Active",
  },
  {
    id: 2,
    name: "Demo User",
    email: "user@app.com",
    password: "user123",
    role: "User",
    status: "Active",
  },
];
const schemas = {
  users: {
    label: "Users",
    description: "Manage people who can access the workspace.",
    fields: [
      ["name", "Full name", "text"],
      ["email", "Email", "email"],
      ["role", "Role", "select", ["Admin", "User", "Manager"]],
      ["status", "Status", "select", ["Active", "Inactive"]],
    ],
  },
  tasks: {
    label: "Tasks",
    description: "Create, assign, prioritize and track your tasks.",
    fields: [
      ["title", "Task title", "text"],
      ["dueDate", "Due date", "date"],
      ["priority", "Priority", "select", ["Low", "Medium", "High"]],
      ["status", "Status", "select", ["Todo", "In progress", "Completed"]],
      [
        "category",
        "Category",
        "select",
        ["Work", "Personal", "Study", "Health"],
      ],
      ["assignee", "Assignee", "text"],
      ["notes", "Notes", "textarea"],
    ],
  },
  appointments: {
    label: "Appointments",
    description: "Keep track of meetings and important dates.",
    fields: [
      ["title", "Appointment title", "text"],
      ["date", "Date", "date"],
      ["time", "Time", "time"],
      [
        "category",
        "Category",
        "select",
        ["Work", "Personal", "Health", "Study"],
      ],
      ["status", "Status", "select", ["Planned", "Confirmed", "Cancelled"]],
      ["description", "Description", "textarea"],
    ],
  },
  projects: {
    label: "Projects",
    description: "Organize projects and monitor their progress.",
    fields: [
      ["name", "Project name", "text"],
      ["owner", "Owner", "text"],
      ["startDate", "Start date", "date"],
      ["endDate", "End date", "date"],
      [
        "status",
        "Status",
        "select",
        ["Planned", "In progress", "Completed", "On hold"],
      ],
      ["priority", "Priority", "select", ["Low", "Medium", "High"]],
    ],
  },
  categories: {
    label: "Categories",
    description: "Organize tasks and appointments with categories.",
    fields: [
      ["name", "Category name", "text"],
      ["type", "Applies to", "select", ["Tasks", "Appointments", "Both"]],
      [
        "color",
        "Color",
        "select",
        ["Blue", "Green", "Red", "Purple", "Orange"],
      ],
      ["description", "Description", "textarea"],
    ],
  },
  notifications: {
    label: "Notifications",
    description: "Review reminders and notification preferences.",
    fields: [
      ["title", "Title", "text"],
      [
        "type",
        "Type",
        "select",
        ["Task reminder", "Appointment", "Project update", "System"],
      ],
      ["date", "Date", "date"],
      ["status", "Status", "select", ["Unread", "Read"]],
      ["message", "Message", "textarea"],
    ],
  },
};
const seed = {
  users: USERS.map(({ password, ...u }) => u),
  tasks: [
    {
      id: 1,
      title: "Finish JavaScript project",
      dueDate: "2026-12-04",
      priority: "High",
      status: "In progress",
      category: "Study",
      assignee: "Demo User",
      notes: "Complete CRUD screens.",
    },
    {
      id: 2,
      title: "Review database chapter",
      dueDate: "2026-12-03",
      priority: "Medium",
      status: "Todo",
      category: "Study",
      assignee: "Demo User",
      notes: "",
    },
    {
      id: 3,
      title: "Prepare weekly plan",
      dueDate: "2026-12-01",
      priority: "Low",
      status: "Completed",
      category: "Personal",
      assignee: "Admin User",
      notes: "",
    },
  ],
  appointments: [
    {
      id: 1,
      title: "Project meeting",
      date: "2026-12-03",
      time: "10:00",
      category: "Study",
      status: "Confirmed",
      description: "Review project progress.",
    },
    {
      id: 2,
      title: "Doctor appointment",
      date: "2026-12-05",
      time: "15:30",
      category: "Health",
      status: "Planned",
      description: "",
    },
  ],
  projects: [
    {
      id: 1,
      name: "MyPlanner",
      owner: "Demo User",
      startDate: "2026-11-20",
      endDate: "2026-12-20",
      status: "In progress",
      priority: "High",
    },
    {
      id: 2,
      name: "Portfolio website",
      owner: "Admin User",
      startDate: "2026-11-01",
      endDate: "2026-12-10",
      status: "Planned",
      priority: "Medium",
    },
  ],
  categories: [
    {
      id: 1,
      name: "Study",
      type: "Both",
      color: "Purple",
      description: "University and learning tasks.",
    },
    {
      id: 2,
      name: "Personal",
      type: "Both",
      color: "Green",
      description: "Personal activities.",
    },
    {
      id: 3,
      name: "Health",
      type: "Appointments",
      color: "Red",
      description: "Health appointments.",
    },
  ],
  notifications: [
    {
      id: 1,
      title: "Project deadline coming up",
      type: "Project update",
      date: "2026-12-04",
      status: "Unread",
      message: "MyPlanner deadline is approaching.",
    },
    {
      id: 2,
      title: "Meeting scheduled",
      type: "Appointment",
      date: "2026-12-03",
      status: "Read",
      message: "Project meeting at 10:00.",
    },
  ],
};
let data = {};
let currentUser = null;
let currentEntity = "tasks";
let page = 1;
let pageSize = 10;
let sortKey = "id";
let sortDir = 1;
let editingId = null;
let charts = [];
function isAdmin() {
  return currentUser?.role === "Admin";
}
function canAccessView(view) {
  if (view === "dashboard") return true;
  if (!schemas[view]) return false;
  if (isAdmin()) return true;
  return (
    currentUser?.role === "User" && ["tasks", "appointments"].includes(view)
  );
}
function canManageEntity(entity) {
  return (
    isAdmin() ||
    (currentUser?.role === "User" && ["tasks", "appointments"].includes(entity))
  );
}
function loadData() {
  Object.keys(schemas).forEach((k) => {
    try {
      data[k] = JSON.parse(localStorage.getItem("mp_" + k)) ?? seed[k];
    } catch {
      data[k] = seed[k];
    }
  });
}
function saveData(k) {
  localStorage.setItem("mp_" + k, JSON.stringify(data[k]));
}
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2300);
}
function showApp() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  document.querySelectorAll("#side-nav [data-view]").forEach((button) => {
    button.classList.toggle("hidden", !canAccessView(button.dataset.view));
  });
  document.querySelectorAll("[data-admin-only]").forEach((element) => {
    element.classList.toggle("hidden", !isAdmin());
  });
  document
    .getElementById("quick-add")
    .classList.toggle("hidden", !canManageEntity("tasks"));
  document.getElementById("sidebar-user").textContent = currentUser.name;
  document.getElementById("sidebar-role").textContent = currentUser.role;
  document.getElementById("user-avatar").textContent =
    currentUser.name[0].toUpperCase();
  document.getElementById("top-avatar").textContent =
    currentUser.name[0].toUpperCase();
  document.getElementById("today-label").textContent =
    new Date().toLocaleDateString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  showView("dashboard");
}
document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document
      .getElementById("login-email")
      .value.trim()
      .toLowerCase(),
    pw = document.getElementById("login-password").value;
  const found = USERS.find(
    (u) => u.email.toLowerCase() === email && u.password === pw,
  );
  if (!found) {
    document.getElementById("login-error").textContent =
      "Incorrect email or password.";
    return;
  }
  currentUser = found;
  sessionStorage.setItem(
    "mp_user",
    JSON.stringify({
      id: found.id,
      name: found.name,
      role: found.role,
      email: found.email,
    }),
  );
  showApp();
});
document.getElementById("logout-btn").addEventListener("click", () => {
  sessionStorage.removeItem("mp_user");
  currentUser = null;
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
});
function showView(view) {
  if (!canAccessView(view)) {
    toast("You don't have access to this section.");
    return;
  }
  document.querySelectorAll(".view").forEach((v) => v.classList.add("hidden"));
  document
    .querySelectorAll(".view")
    .forEach((v) => v.classList.remove("active"));
  document
    .querySelectorAll(".nav-item")
    .forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  if (view === "dashboard") {
    document.getElementById("dashboard-view").classList.remove("hidden");
    document.getElementById("dashboard-view").classList.add("active");
    document.getElementById("page-title").textContent = "Dashboard";
    renderDashboard();
  } else {
    currentEntity = view;
    page = 1;
    document.getElementById("entity-view").classList.remove("hidden");
    document.getElementById("entity-view").classList.add("active");
    document.getElementById("page-title").textContent = schemas[view].label;
    document.getElementById("entity-heading").textContent = schemas[view].label;
    document.getElementById("entity-description").textContent =
      schemas[view].description;
    document
      .getElementById("add-record")
      .classList.toggle("hidden", !canManageEntity(view));
    renderTable();
  }
  document.getElementById("sidebar").classList.remove("open");
}
document.getElementById("side-nav").addEventListener("click", (e) => {
  const b = e.target.closest("[data-view]");
  if (b) showView(b.dataset.view);
});
document
  .querySelectorAll("[data-go]")
  .forEach((b) => b.addEventListener("click", () => showView(b.dataset.go)));
document
  .getElementById("menu-toggle")
  .addEventListener("click", () =>
    document.getElementById("sidebar").classList.toggle("open"),
  );
function renderDashboard() {
  const tasks = data.tasks,
    done = tasks.filter((x) => x.status === "Completed").length,
    open = tasks.length - done,
    unread = data.notifications.filter((x) => x.status === "Unread").length;
  const kpis = [
    ["Total tasks", tasks.length, "✓", "All tasks in your planner"],
    [
      "Completed tasks",
      done,
      "◉",
      tasks.length
        ? Math.round((done / tasks.length) * 100) + "% completion"
        : "No tasks yet",
    ],
    ["Appointments", data.appointments.length, "▣", "Scheduled appointments"],
    ...(isAdmin()
      ? [["Unread notifications", unread, "♧", "Need your attention"]]
      : []),
  ];
  document.getElementById("kpi-grid").innerHTML = kpis
    .map(
      (k) =>
        `<article class="kpi-card"><div class="kpi-top"><span>${k[0]}</span><span class="kpi-icon">${k[2]}</span></div><div class="kpi-value">${k[1]}</div><div class="kpi-note">${k[3]}</div></article>`,
    )
    .join("");
  charts.forEach((c) => c.destroy());
  charts = [];
  const count = (arr, key, values) =>
    values.map((v) => arr.filter((x) => x[key] === v).length);
  const mk = (id, type, labels, values) => {
    const ctx = document.getElementById(id);
    charts.push(
      new Chart(ctx, {
        type,
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: [
                "#626eea",
                "#20b486",
                "#f5a742",
                "#e45b68",
                "#7d83a5",
                "#42a5c5",
              ],
              borderWidth: 0,
              borderRadius: type === "bar" ? 6 : 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: { boxWidth: 9, font: { size: 10 } },
            },
          },
        },
      }),
    );
  };
  mk(
    "chart-tasks",
    "doughnut",
    ["Todo", "In progress", "Completed"],
    count(tasks, "status", ["Todo", "In progress", "Completed"]),
  );
  mk(
    "chart-appointments",
    "pie",
    ["Work", "Personal", "Health", "Study"],
    count(data.appointments, "category", [
      "Work",
      "Personal",
      "Health",
      "Study",
    ]),
  );
  mk(
    "chart-priority",
    "bar",
    ["Low", "Medium", "High"],
    count(tasks, "priority", ["Low", "Medium", "High"]),
  );
  if (isAdmin()) {
    mk(
      "chart-projects",
      "bar",
      ["Planned", "In progress", "Completed", "On hold"],
      count(data.projects, "status", [
        "Planned",
        "In progress",
        "Completed",
        "On hold",
      ]),
    );
    mk(
      "chart-users",
      "pie",
      ["Admin", "User", "Manager"],
      count(data.users, "role", ["Admin", "User", "Manager"]),
    );
    mk(
      "chart-notifications",
      "doughnut",
      ["Task reminder", "Appointment", "Project update", "System"],
      count(data.notifications, "type", [
        "Task reminder",
        "Appointment",
        "Project update",
        "System",
      ]),
    );
  }
  document.getElementById("recent-tasks").innerHTML =
    tasks
      .slice(-4)
      .reverse()
      .map(
        (t) =>
          `<div class="recent-row"><b>${escapeHtml(t.title)}</b><span>${escapeHtml(t.status)} · ${escapeHtml(t.dueDate || "No date")}</span></div>`,
      )
      .join("") || '<div class="empty-state">No tasks yet.</div>';
}
function escapeHtml(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function optionsFor(field) {
  return field[3] || [];
}
function renderTable() {
  const schema = schemas[currentEntity];
  let rows = [...data[currentEntity]];
  const q = document.getElementById("search-input").value.toLowerCase();
  const f1 = document.getElementById("filter-one").value,
    f2 = document.getElementById("filter-two").value;
  rows = rows.filter((r) =>
    Object.values(r).join(" ").toLowerCase().includes(q),
  );
  const filterFields = schema.fields.filter((f) => f[2] === "select");
  if (f1 && filterFields[0])
    rows = rows.filter((r) => r[filterFields[0][0]] === f1);
  if (f2 && filterFields[1])
    rows = rows.filter((r) => r[filterFields[1][0]] === f2);
  rows.sort(
    (a, b) =>
      String(a[sortKey] ?? "").localeCompare(
        String(b[sortKey] ?? ""),
        undefined,
        { numeric: true },
      ) * sortDir,
  );
  const total = rows.length,
    pages = Math.max(1, Math.ceil(total / pageSize));
  page = Math.min(page, pages);
  const shown = rows.slice((page - 1) * pageSize, page * pageSize);
  document.getElementById("table-head").innerHTML =
    "<tr>" +
    schema.fields
      .slice(0, 5)
      .map((f) => `<th data-sort="${f[0]}">${f[1]} ↕</th>`)
      .join("") +
    "<th>Actions</th></tr>";
  document.getElementById("table-body").innerHTML =
    shown
      .map((r) => {
        const manageActions = canManageEntity(currentEntity)
          ? `<button data-action="edit" data-id="${r.id}">Edit</button><button class="delete" data-action="delete" data-id="${r.id}">Delete</button>`
          : "";
        return (
          "<tr>" +
          schema.fields
            .slice(0, 5)
            .map(
              (f) =>
                `<td>${f[2] === "select" ? `<span class="status-pill">${escapeHtml(r[f[0]])}</span>` : escapeHtml(r[f[0]] || "—")}</td>`,
            )
            .join("") +
          `<td><div class="row-actions"><button data-action="view" data-id="${r.id}">View</button>${manageActions}</div></td></tr>`
        );
      })
      .join("") ||
    '<tr><td colspan="7"><div class="empty-state">No records found.</div></td></tr>';
  document.getElementById("table-info").textContent =
    `Showing ${total ? (page - 1) * pageSize + 1 : 0}–${Math.min(page * pageSize, total)} of ${total} records`;
  document.getElementById("page-number").textContent = `${page} / ${pages}`;
  document.getElementById("prev-page").disabled = page <= 1;
  document.getElementById("next-page").disabled = page >= pages;
  document.querySelectorAll("#table-head th[data-sort]").forEach((th) =>
    th.addEventListener("click", () => {
      sortKey = th.dataset.sort;
      sortDir *= -1;
      renderTable();
    }),
  );
  const selects = filterFields;
  const s1 = document.getElementById("filter-one"),
    s2 = document.getElementById("filter-two");
  if (s1.dataset.entity !== currentEntity) {
    s1.innerHTML =
      '<option value="">All ' +
      (selects[0]?.[1] || "") +
      "</option>" +
      (selects[0]
        ? optionsFor(selects[0])
            .map((v) => `<option>${v}</option>`)
            .join("")
        : "");
    s2.innerHTML =
      '<option value="">All ' +
      (selects[1]?.[1] || "") +
      "</option>" +
      (selects[1]
        ? optionsFor(selects[1])
            .map((v) => `<option>${v}</option>`)
            .join("")
        : "");
    s1.dataset.entity = currentEntity;
    s2.dataset.entity = currentEntity;
  }
}
["search-input", "filter-one", "filter-two"].forEach((id) =>
  document.getElementById(id).addEventListener("input", () => {
    page = 1;
    renderTable();
  }),
);
document.getElementById("page-size").addEventListener("change", (e) => {
  pageSize = Number(e.target.value);
  page = 1;
  renderTable();
});
document.getElementById("prev-page").addEventListener("click", () => {
  page--;
  renderTable();
});
document.getElementById("next-page").addEventListener("click", () => {
  page++;
  renderTable();
});
function openModal(id = null, readOnly = false) {
  if (
    !canAccessView(currentEntity) ||
    (!readOnly && !canManageEntity(currentEntity))
  ) {
    toast("You don't have permission to change these records.");
    return;
  }
  editingId = id;
  const record = id ? data[currentEntity].find((x) => x.id === id) : null;
  document.getElementById("modal-title").textContent = readOnly
    ? "Record details"
    : id
      ? "Edit record"
      : "Add " + schemas[currentEntity].label.toLowerCase().slice(0, -1);
  document.getElementById("form-fields").innerHTML = schemas[
    currentEntity
  ].fields
    .map((f) => {
      const val = record?.[f[0]] ?? "";
      let input =
        f[2] === "select"
          ? `<select name="${f[0]}" ${readOnly ? "disabled" : ""} required>${optionsFor(
              f,
            )
              .map(
                (o) => `<option ${val === o ? "selected" : ""}>${o}</option>`,
              )
              .join("")}</select>`
          : f[2] === "textarea"
            ? `<textarea name="${f[0]}" ${readOnly ? "disabled" : ""}>${escapeHtml(val)}</textarea>`
            : `<input name="${f[0]}" type="${f[2]}" value="${escapeHtml(val)}" ${readOnly ? "disabled" : ""} ${["name", "title", "email"].includes(f[0]) ? "required" : ""}>`;
      return `<label class="field ${f[2] === "textarea" ? "full-field" : ""}">${f[1]}${input}</label>`;
    })
    .join("");
  document
    .querySelector('#record-form button[type="submit"]')
    .classList.toggle("hidden", readOnly);
  document.getElementById("record-modal").classList.remove("hidden");
}
function closeModal() {
  document.getElementById("record-modal").classList.add("hidden");
}
document
  .getElementById("add-record")
  .addEventListener("click", () => openModal());
document.getElementById("quick-add").addEventListener("click", () => {
  showView("tasks");
  openModal();
});
document.getElementById("close-modal").addEventListener("click", closeModal);
document.getElementById("cancel-modal").addEventListener("click", closeModal);
document.getElementById("record-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!canManageEntity(currentEntity)) {
    toast("You don't have permission to change these records.");
    return;
  }
  const obj = Object.fromEntries(new FormData(e.target).entries());
  if (editingId) {
    const i = data[currentEntity].findIndex((x) => x.id === editingId);
    data[currentEntity][i] = { ...data[currentEntity][i], ...obj };
    toast("Record updated successfully.");
  } else {
    obj.id = Math.max(0, ...data[currentEntity].map((x) => x.id)) + 1;
    data[currentEntity].push(obj);
    toast("Record created successfully.");
  }
  saveData(currentEntity);
  closeModal();
  renderTable();
});
document.getElementById("table-body").addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const id = Number(b.dataset.id),
    action = b.dataset.action;
  if (action === "view") openModal(id, true);
  if (action === "edit" && canManageEntity(currentEntity)) openModal(id);
  if (
    action === "delete" &&
    canManageEntity(currentEntity) &&
    confirm("Are you sure you want to delete this record?")
  ) {
    data[currentEntity] = data[currentEntity].filter((x) => x.id !== id);
    saveData(currentEntity);
    renderTable();
    toast("Record deleted.");
  }
});
document.getElementById("export-csv").addEventListener("click", () => {
  const rows = data[currentEntity],
    fields = schemas[currentEntity].fields;
  const csv = [
    fields.map((f) => f[1]).join(","),
    ...rows.map((r) =>
      fields
        .map((f) => '"' + String(r[f[0]] ?? "").replace(/"/g, '""') + '"')
        .join(","),
    ),
  ].join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = currentEntity + ".csv";
  a.click();
  URL.revokeObjectURL(url);
  toast("CSV exported.");
});
loadData();
try {
  const saved = JSON.parse(sessionStorage.getItem("mp_user"));
  if (saved) {
    currentUser = saved;
    showApp();
  }
} catch {}
