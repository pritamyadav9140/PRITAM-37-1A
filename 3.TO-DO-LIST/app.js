"use strict";

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");

const tasks = [];

function renderTasks() {
  taskList.replaceChildren();
  emptyState.hidden = tasks.length > 0;

  const completedCount = tasks.filter((task) => task.completed).length;
  const remainingCount = tasks.length - completedCount;
  taskCount.textContent =
    tasks.length === 0
      ? "No tasks yet"
      : `${remainingCount} left · ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

  tasks.forEach((task, index) => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " is-complete" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute(
      "aria-label",
      task.completed ? `Mark "${task.text}" as incomplete` : `Mark "${task.text}" as complete`,
    );
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const actions = document.createElement("div");
    actions.className = "task-actions";
    actions.setAttribute("aria-label", `Actions for ${task.text}`);

    const moveUpButton = createActionButton(
      "↑",
      `Move "${task.text}" up`,
      index === 0,
      () => {
        [tasks[index - 1], tasks[index]] = [tasks[index], tasks[index - 1]];
        renderTasks();
      },
    );

    const moveDownButton = createActionButton(
      "↓",
      `Move "${task.text}" down`,
      index === tasks.length - 1,
      () => {
        [tasks[index], tasks[index + 1]] = [tasks[index + 1], tasks[index]];
        renderTasks();
      },
    );

    const deleteButton = createActionButton("Delete", `Delete "${task.text}"`, false, () => {
      tasks.splice(index, 1);
      renderTasks();
    });
    deleteButton.classList.add("delete-button");

    actions.append(moveUpButton, moveDownButton, deleteButton);
    item.append(checkbox, text, actions);
    taskList.append(item);
  });
}

function createActionButton(label, accessibleName, disabled, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.setAttribute("aria-label", accessibleName);
  button.title = accessibleName;
  button.disabled = disabled;
  button.addEventListener("click", onClick);
  return button;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (!text) {
    taskInput.focus();
    return;
  }

  tasks.push({ text, completed: false });
  taskInput.value = "";
  renderTasks();
  taskInput.focus();
});

renderTasks();
