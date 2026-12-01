import { useEffect, useState } from "react";

type Task = {
  id: number;
  title: string;
  done: boolean;
};

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");

  function loadTasks() {
    fetch(`${API_URL}/tasks`)
      .then((response) => response.json())
      .then((data) => setTasks(data));
  }

  useEffect(() => {
    loadTasks();
  }, []);

  function addTask() {
    if (title.trim() === "") return;

    fetch(`${API_URL}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title, done: false }),
    }).then(() => {
      setTitle("");
      loadTasks();
    });
  }

  return (
    <div style={{ maxWidth: 500, margin: "40px auto" }}>
      <h1>Mes tâches</h1>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Nouvelle tâche..."
      />
      <button onClick={addTask}>Ajouter</button>

      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            {task.done ? "✅" : "⬜"} {task.title}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;