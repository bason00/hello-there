const form = document.querySelector("#task-form");
const list = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const clearAllButton = document.querySelector("#clear-all");

const STORAGE_KEY = "task-compass.tasks";

const state = {
  tasks: [],
};

const formatDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const saveTasks = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
};

const loadTasks = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(stored)) {
      state.tasks = stored;
    }
  } catch (error) {
    console.warn("Unable to load stored tasks", error);
  }
};

const renderTasks = () => {
  list.innerHTML = "";

  if (state.tasks.length === 0) {
    emptyState.style.display = "block";
    list.appendChild(emptyState);
    return;
  }

  emptyState.style.display = "none";

  state.tasks
    .slice()
    .sort((a, b) => b.emergencyWeight - a.emergencyWeight)
    .forEach((task) => {
      const card = document.createElement("article");
      card.className = "task-card";

      const header = document.createElement("div");
      header.className = "task-header";

      const titleBlock = document.createElement("div");
      const title = document.createElement("h3");
      title.className = "task-title";
      title.textContent = task.title;
      const meta = document.createElement("p");
      meta.className = "task-meta";
      meta.textContent = `Time: ${formatDateTime(task.time)}`;

      titleBlock.appendChild(title);
      titleBlock.appendChild(meta);

      const badge = document.createElement("span");
      badge.className = `badge ${task.emergency}`;
      badge.textContent = task.emergency;

      header.appendChild(titleBlock);
      header.appendChild(badge);

      const body = document.createElement("div");
      body.className = "task-body";

      const doBlock = document.createElement("div");
      doBlock.innerHTML = `<strong>What to do</strong><p>${task.todo}</p>`;

      const dontBlock = document.createElement("div");
      dontBlock.innerHTML = `<strong>What not to do</strong><p>${task.notTodo}</p>`;

      body.appendChild(doBlock);
      body.appendChild(dontBlock);

      if (task.image) {
        const image = document.createElement("img");
        image.className = "task-image";
        image.src = task.image;
        image.alt = `Reference for ${task.title}`;
        body.appendChild(image);
      }

      const actions = document.createElement("div");
      actions.className = "task-actions";
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.textContent = "Remove";
      removeButton.addEventListener("click", () => {
        state.tasks = state.tasks.filter((item) => item.id !== task.id);
        saveTasks();
        renderTasks();
      });

      actions.appendChild(removeButton);

      card.appendChild(header);
      card.appendChild(body);
      card.appendChild(actions);

      list.appendChild(card);
    });
};

const readImage = (file) =>
  new Promise((resolve) => {
    if (!file) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target.result);
    reader.readAsDataURL(file);
  });

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const file = formData.get("image");

  const image = await readImage(file);

  const emergency = formData.get("emergency");
  const emergencyWeight = emergency === "high" ? 3 : emergency === "medium" ? 2 : 1;

  const task = {
    id: crypto.randomUUID(),
    title: formData.get("title").trim(),
    time: formData.get("time"),
    todo: formData.get("todo").trim(),
    notTodo: formData.get("notTodo").trim(),
    emergency,
    emergencyWeight,
    image,
  };

  state.tasks.unshift(task);
  saveTasks();
  renderTasks();
  form.reset();
});

clearAllButton.addEventListener("click", () => {
  if (!state.tasks.length) {
    return;
  }
  const shouldClear = window.confirm("Clear every task?");
  if (!shouldClear) {
    return;
  }
  state.tasks = [];
  saveTasks();
  renderTasks();
});

loadTasks();
renderTasks();
