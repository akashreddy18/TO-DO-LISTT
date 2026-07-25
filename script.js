const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const API_URL = "/api/tasks";

// Load all tasks from MongoDB on page load
document.addEventListener("DOMContentLoaded", fetchTasks);

// Support pressing "Enter" key in the input field to add a task
taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addTask();
  }
});

async function fetchTasks() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Failed to fetch tasks");
    const tasks = await res.json();
    taskList.innerHTML = "";
    tasks.forEach(task => renderTask(task));
  } catch (error) {
    console.error("Error fetching tasks:", error);
  }
}

function renderTask(task) {
  const li = document.createElement("li");
  li.dataset.id = task._id;
  li.textContent = task.text;

  if (task.completed) {
    li.classList.add("completed");
  }

  // Toggle completed status
  li.addEventListener("click", async (e) => {
    // If the click was on the delete button, ignore it
    if (e.target.classList.contains("delete")) return;

    const isCompleted = li.classList.contains("completed");
    try {
      const res = await fetch(`${API_URL}/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !isCompleted })
      });
      if (res.ok) {
        li.classList.toggle("completed");
      } else {
        console.error("Failed to update task status");
      }
    } catch (error) {
      console.error("Error updating task:", error);
    }
  });

  // Create delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "X";
  deleteBtn.className = "delete";

  // Delete task
  deleteBtn.addEventListener("click", async (e) => {
    e.stopPropagation(); // Prevent the li click event from triggering
    try {
      const res = await fetch(`${API_URL}/${task._id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        li.remove();
      } else {
        console.error("Failed to delete task");
      }
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  });

  li.appendChild(deleteBtn);
  taskList.appendChild(li);
}

async function addTask() {
  const taskText = taskInput.value.trim();

  if (taskText === "") {
    alert("Please enter a task");
    return;
  }

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: taskText })
    });

    if (res.ok) {
      const newTask = await res.json();
      renderTask(newTask);
      taskInput.value = "";
    } else {
      const errData = await res.json();
      alert(`Failed to add task: ${errData.message}`);
    }
  } catch (error) {
    console.error("Error adding task:", error);
    alert("Error adding task to database");
  }
}