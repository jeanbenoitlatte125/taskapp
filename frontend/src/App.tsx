import { useEffect, useState } from "react";

type Task = {
  id: number;
  title: string;
  done: boolean;
};

const API_URL = "http://127.0.0.1:8010";

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");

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

  function toggleTask(task: Task) {
    fetch(`${API_URL}/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: task.title, done: !task.done }),
    }).then(() => loadTasks());
  }

  function deleteTask(id: number) {
    fetch(`${API_URL}/tasks/${id}`, { method: "DELETE" }).then(() =>
      loadTasks()
    );
  }

  function summarize() {
    setSummary("Résumé en cours...");
    fetch(`${API_URL}/summarize`)
      .then((response) => response.json())
      .then((data) => setSummary(data.summary ?? data.detail))
      .catch(() => setSummary("Erreur : impossible de joindre l'API."));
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
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => toggleTask(task)}
            />{" "}
            {task.title}{" "}
            <button onClick={() => deleteTask(task.id)}>Supprimer</button>
          </li>
        ))}
      </ul>

      <button onClick={summarize}>Résumer avec l'IA</button>
      <p>{summary}</p>
    </div>
  );
}

export default App;