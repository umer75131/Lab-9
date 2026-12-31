import { useCallback, useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:3001/students";
const emptyForm = { id: null, name: "", email: "" };

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  const showError = (err) =>
    setMessage({ type: "error", text: err.response?.data?.error || "Server is not reachable." });

  // Loads all students, or only those whose email starts with the search text
  const loadStudents = useCallback(async () => {
    try {
      const res = await axios.get(API, { params: { email: search } });
      setStudents(res.data);
    } catch (err) { showError(err); }
  }, [search]);

  useEffect(() => { loadStudents(); }, [loadStudents]);

  // Runs a create, update or delete request, then shows the result
  const run = async (action) => {
    try {
      const res = await action();
      setMessage({ type: "success", text: res.data.message });
      setForm(emptyForm);
      loadStudents();
    } catch (err) { showError(err); }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    run(() => (form.id ? axios.put(`${API}/${form.id}`, form) : axios.post(API, form)));
  };

  return (
    <div>
      <h1>Student CRUD</h1>
      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <button type="submit">{form.id ? "Update" : "Add"}</button>
      </form>
      {message.text && <p className={message.type}>{message.text}</p>}

      <input placeholder="Search by email" value={search} onChange={(e) => setSearch(e.target.value)} />
      <ul>
        {students.map((s) => (
          <li key={s.id}>
            <span>{s.name} - {s.email}</span>
            <button onClick={() => setForm(s)}>Edit</button>
            <button onClick={() => run(() => axios.delete(`${API}/${s.id}`))}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
