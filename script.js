"use strict";

const STORAGE_KEY = "rico-todo-list-tasks";
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const clearCompletedButton = document.getElementById("clear-completed");

let tasks = loadTasks();

function loadTasks() {
    try {
        const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!Array.isArray(savedTasks)) return [];

        return savedTasks.filter((task) =>
            task && typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean"
        );
    } catch (error) {
        console.warn("Saved tasks could not be read. Starting with an empty list.", error);
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.warn("Tasks could not be saved in this browser.", error);
    }
}

function updateSummary() {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    taskCount.textContent = `${total} ${total === 1 ? "task" : "tasks"}`;
    clearCompletedButton.disabled = completed === 0;
}

function renderTasks() {
    taskList.replaceChildren();

    if (tasks.length === 0) {
        const emptyState = document.createElement("li");
        emptyState.className = "empty-state";
        emptyState.innerHTML = `
            <span class="empty-icon" aria-hidden="true">✳</span>
            <strong>No tasks yet</strong>
            <span>Add your first task to get started.</span>
        `;
        taskList.append(emptyState);
        updateSummary();
        return;
    }

    tasks.forEach((task) => taskList.append(createTaskElement(task)));
    updateSummary();
}

function createTaskElement(task) {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;
    item.dataset.taskId = task.id;

    const checkbox = document.createElement("input");
    checkbox.className = "task-check";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as completed`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "action-button edit-button";
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Edit task: ${task.text}`);
    editButton.addEventListener("click", () => beginEdit(item, task));

    const deleteButton = document.createElement("button");
    deleteButton.className = "action-button delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    actions.append(editButton, deleteButton);
    item.append(checkbox, text, actions);
    return item;
}

function addTask(taskText) {
    const cleanText = taskText.trim();
    if (!cleanText) {
        alert("Please enter a task before adding it.");
        taskInput.focus();
        return;
    }

    tasks.push({
        id: (globalThis.crypto && typeof crypto.randomUUID === "function")
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        text: cleanText,
        completed: false
    });
    saveTasks();
    renderTasks();
    taskInput.value = "";
    taskInput.focus();
}

function beginEdit(item, task) {
    const editInput = document.createElement("input");
    editInput.className = "edit-input";
    editInput.type = "text";
    editInput.maxLength = 120;
    editInput.value = task.text;
    editInput.setAttribute("aria-label", "Edit task text");

    const actions = item.querySelector(".task-actions");
    const saveButton = document.createElement("button");
    saveButton.className = "action-button edit-button";
    saveButton.type = "button";
    saveButton.textContent = "Save";

    const cancelButton = document.createElement("button");
    cancelButton.className = "action-button delete-button";
    cancelButton.type = "button";
    cancelButton.textContent = "Cancel";

    const saveEdit = () => {
        const newText = editInput.value.trim();
        if (!newText) {
            alert("A task cannot be empty. Please enter a task name.");
            editInput.focus();
            return;
        }
        task.text = newText;
        saveTasks();
        renderTasks();
    };

    saveButton.addEventListener("click", saveEdit);
    cancelButton.addEventListener("click", renderTasks);
    editInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") saveEdit();
        if (event.key === "Escape") renderTasks();
    });

    item.querySelector(".task-check").hidden = true;
    item.querySelector(".task-text").replaceWith(editInput);
    actions.replaceChildren(saveButton, cancelButton);
    editInput.focus();
    editInput.select();
}

function toggleTask(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
}

function deleteTask(taskId) {
    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasks();
    renderTasks();
}

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(taskInput.value);
});

clearCompletedButton.addEventListener("click", () => {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    renderTasks();
});

renderTasks();
