import { createContext, useContext, useReducer, useState } from "react";

// ─── INITIAL STATE ───────────────────────────────────────────────────────────
const initialState = {
  todos: [
    { id: "1", title: "Read manga vol.12", status: "done", createdAt: new Date().toISOString() },
    { id: "2", title: "Study Redux patterns", status: "in-progress", createdAt: new Date().toISOString() },
    { id: "3", title: "Build a cool project", status: "pending", createdAt: new Date().toISOString() },
  ],
};

// ─── TODOS SLICE (actions + reducer) ─────────────────────────────────────────
const ADD_TASK = "todos/addTask";
const CHANGE_STATUS = "todos/changeStatus";
const DELETE_TASK = "todos/deleteTask";

function todosReducer(state, action) {
  switch (action.type) {
    case ADD_TASK:
      return {
        ...state,
        todos: [
          ...state.todos,
          {
            id: crypto.randomUUID(),
            title: action.payload.title,
            status: "pending",
            createdAt: new Date().toISOString(),
          },
        ],
      };
    case CHANGE_STATUS:
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload.id
            ? { ...todo, status: action.payload.status }
            : todo
        ),
      };
    case DELETE_TASK:
      return {
        ...state,
        todos: state.todos.filter((todo) => todo.id !== action.payload.id),
      };
    default:
      return state;
  }
}

// ─── ACTION CREATORS ─────────────────────────────────────────────────────────
const addTask = (title) => ({ type: ADD_TASK, payload: { title } });
const changeStatus = (id, status) => ({ type: CHANGE_STATUS, payload: { id, status } });
const deleteTask = (id) => ({ type: DELETE_TASK, payload: { id } });

// ─── STORE (Context) ──────────────────────────────────────────────────────────
const StoreContext = createContext(null);

function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(todosReducer, initialState);
  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
}

function useStore() {
  return useContext(StoreContext);
}

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const STATUS = {
  pending:     { label: "Pending",     color: "#f59e0b", bg: "#fef3c7", dot: "#f59e0b" },
  "in-progress": { label: "In Progress", color: "#3b82f6", bg: "#dbeafe", dot: "#3b82f6" },
  done:        { label: "Done",        color: "#10b981", bg: "#d1fae5", dot: "#10b981" },
};

// ─── COMPONENTS ───────────────────────────────────────────────────────────────
function AddTaskForm() {
  const { dispatch } = useStore();
  const [input, setInput] = useState("");

  const handleAdd = () => {
    if (!input.trim()) return;
    dispatch(addTask(input.trim()));
    setInput("");
  };

  return (
    <div style={{
      display: "flex", gap: "10px", marginBottom: "32px",
    }}>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        placeholder="Add a new task…"
        style={{
          flex: 1, padding: "14px 18px",
          border: "2px solid #e5e7eb", borderRadius: "12px",
          fontSize: "15px", fontFamily: "'DM Mono', monospace",
          outline: "none", background: "#fafafa",
          transition: "border-color 0.2s",
          color: "#111",
        }}
        onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
        onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
      />
      <button
        onClick={handleAdd}
        style={{
          padding: "14px 22px", background: "#6366f1",
          color: "#fff", border: "none", borderRadius: "12px",
          fontSize: "15px", fontWeight: 700, cursor: "pointer",
          fontFamily: "'DM Mono', monospace",
          transition: "background 0.2s, transform 0.1s",
          letterSpacing: "0.03em",
        }}
        onMouseEnter={(e) => (e.target.style.background = "#4f46e5")}
        onMouseLeave={(e) => (e.target.style.background = "#6366f1")}
        onMouseDown={(e) => (e.target.style.transform = "scale(0.96)")}
        onMouseUp={(e) => (e.target.style.transform = "scale(1)")}
      >
        + ADD
      </button>
    </div>
  );
}

function TodoCard({ todo }) {
  const { dispatch } = useStore();
  const statuses = ["pending", "in-progress", "done"];
  const cfg = STATUS[todo.status];

  return (
    <div style={{
      background: "#fff", borderRadius: "14px",
      padding: "18px 20px", marginBottom: "12px",
      border: "1.5px solid #f0f0f0",
      boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
      display: "flex", alignItems: "center", gap: "14px",
      transition: "box-shadow 0.2s",
      opacity: todo.status === "done" ? 0.7 : 1,
    }}
    onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 4px 18px rgba(99,102,241,0.12)")}
    onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)")}
    >
      {/* Status dot */}
      <div style={{
        width: 12, height: 12, borderRadius: "50%",
        background: cfg.dot, flexShrink: 0,
        boxShadow: `0 0 0 3px ${cfg.bg}`,
      }} />

      {/* Title */}
      <span style={{
        flex: 1, fontSize: "15px", fontFamily: "'DM Mono', monospace",
        color: "#111", fontWeight: 500,
        textDecoration: todo.status === "done" ? "line-through" : "none",
        letterSpacing: "0.01em",
      }}>
        {todo.title}
      </span>

      {/* Status selector */}
      <select
        value={todo.status}
        onChange={(e) => dispatch(changeStatus(todo.id, e.target.value))}
        style={{
          padding: "6px 10px", borderRadius: "8px",
          border: `1.5px solid ${cfg.dot}`,
          background: cfg.bg, color: cfg.color,
          fontFamily: "'DM Mono', monospace", fontSize: "12px",
          fontWeight: 700, cursor: "pointer", outline: "none",
        }}
      >
        {statuses.map((s) => (
          <option key={s} value={s}>{STATUS[s].label}</option>
        ))}
      </select>

      {/* Delete */}
      <button
        onClick={() => dispatch(deleteTask(todo.id))}
        title="Delete task"
        style={{
          background: "none", border: "none", cursor: "pointer",
          color: "#d1d5db", fontSize: "18px", padding: "4px 6px",
          borderRadius: "8px", lineHeight: 1,
          transition: "color 0.15s, background 0.15s",
        }}
        onMouseEnter={(e) => { e.target.style.color = "#ef4444"; e.target.style.background = "#fee2e2"; }}
        onMouseLeave={(e) => { e.target.style.color = "#d1d5db"; e.target.style.background = "none"; }}
      >
        ✕
      </button>
    </div>
  );
}

function Stats() {
  const { state } = useStore();
  const total = state.todos.length;
  const done = state.todos.filter((t) => t.status === "done").length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div style={{ marginBottom: "28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", alignItems: "center" }}>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "#9ca3af", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Progress
        </span>
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "13px", color: "#6366f1", fontWeight: 700 }}>
          {done}/{total} done
        </span>
      </div>
      <div style={{ background: "#f0f0f0", borderRadius: "99px", height: "6px", overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: "99px",
          background: "linear-gradient(90deg, #6366f1, #10b981)",
          width: `${pct}%`, transition: "width 0.4s ease",
        }} />
      </div>
    </div>
  );
}

function FilterBar({ filter, setFilter }) {
  return (
    <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
      {["all", "pending", "in-progress", "done"].map((f) => (
        <button
          key={f}
          onClick={() => setFilter(f)}
          style={{
            padding: "6px 14px", borderRadius: "99px", border: "none",
            fontFamily: "'DM Mono', monospace", fontSize: "12px",
            fontWeight: 700, cursor: "pointer", textTransform: "uppercase",
            letterSpacing: "0.06em",
            background: filter === f ? "#6366f1" : "#f0f0f0",
            color: filter === f ? "#fff" : "#6b7280",
            transition: "all 0.15s",
          }}
        >
          {f === "all" ? "All" : STATUS[f].label}
        </button>
      ))}
    </div>
  );
}

function TodoList() {
  const { state } = useStore();
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all"
    ? state.todos
    : state.todos.filter((t) => t.status === filter);

  return (
    <>
      <FilterBar filter={filter} setFilter={setFilter} />
      {filtered.length === 0
        ? <p style={{ textAlign: "center", color: "#d1d5db", fontFamily: "'DM Mono', monospace", padding: "40px 0" }}>
            No tasks here!
          </p>
        : filtered.map((todo) => <TodoCard key={todo.id} todo={todo} />)
      }
    </>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <StoreProvider>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f5f4f0; min-height: 100vh; }
      `}</style>
      <div style={{
        minHeight: "100vh", background: "#f5f4f0",
        display: "flex", justifyContent: "center", padding: "48px 16px",
      }}>
        <div style={{ width: "100%", maxWidth: "580px" }}>
          {/* Header */}
          <div style={{ marginBottom: "36px" }}>
            <div style={{
              display: "inline-block", background: "#6366f1",
              color: "#fff", fontFamily: "'DM Mono', monospace",
              fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em",
              padding: "4px 10px", borderRadius: "6px", marginBottom: "12px",
              textTransform: "uppercase",
            }}>
              Redux Store
            </div>
            <h1 style={{
              fontFamily: "'Syne', sans-serif", fontSize: "42px",
              fontWeight: 800, color: "#111", lineHeight: 1.1,
              letterSpacing: "-0.02em",
            }}>
              Task<br />
              <span style={{ color: "#6366f1" }}>Manager.</span>
            </h1>
            <p style={{
              marginTop: "10px", fontFamily: "'DM Mono', monospace",
              fontSize: "13px", color: "#9ca3af",
            }}>
              store → todosSlice → dispatch → UI
            </p>
          </div>

          {/* Card */}
          <div style={{
            background: "#fff", borderRadius: "20px",
            padding: "28px", boxShadow: "0 8px 40px rgba(0,0,0,0.07)",
          }}>
            <Stats />
            <AddTaskForm />
            <TodoList />
          </div>

          {/* Redux Architecture note */}
          <div style={{
            marginTop: "20px", padding: "16px 20px",
            background: "#1e1e2e", borderRadius: "14px",
            fontFamily: "'DM Mono', monospace", fontSize: "12px",
            color: "#cba6f7", lineHeight: 1.8,
          }}>
            <span style={{ color: "#6c7086" }}>// todosSlice actions</span><br />
            <span style={{ color: "#89b4fa" }}>addTask</span>(<span style={{ color: "#a6e3a1" }}>"title"</span>) → dispatch → reducer<br />
            <span style={{ color: "#89b4fa" }}>changeStatus</span>(<span style={{ color: "#a6e3a1" }}>"id"</span>, <span style={{ color: "#a6e3a1" }}>"done"</span>) → dispatch → reducer<br />
            <span style={{ color: "#89b4fa" }}>deleteTask</span>(<span style={{ color: "#a6e3a1" }}>"id"</span>) → dispatch → reducer
          </div>
        </div>
      </div>
    </StoreProvider>
  );
}
