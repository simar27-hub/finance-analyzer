import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

function Dashboard() {

  // 🎨 COLORS
  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#A28CFF",
    "#FF6B6B",
    "#4ECDC4",
    "#FFD93D",
  ];

  const [expenses, setExpenses] = useState([]);
  const [month, setMonth] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [categories, setCategories] = useState([]);

  const [editId, setEditId] = useState(null);
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editNote, setEditNote] = useState("");

  // 🔥 FETCH
  const fetchExpenses = async () => {
    let url = "http://localhost:8000/expenses";

    if (month) {
      url = `http://localhost:8000/monthly?month=${month}`;
    }

    const res = await fetch(url);
    let data = await res.json();

    const uniqueCategories = [...new Set(data.map(item => item.category))];
    setCategories(uniqueCategories);

    if (category) {
      data = data.filter(
        (item) => item.category.toLowerCase() === category.toLowerCase()
      );
    }

    setExpenses(data);
  };

  useEffect(() => {
    fetchExpenses();
  }, [month, category]);

  // 🔥 DELETE
  const deleteExpense = async (id) => {
    await fetch(`http://localhost:8000/delete/${id}`, {
      method: "DELETE",
    });
    fetchExpenses();
  };

  // 🔥 UPDATE
  const updateExpense = async () => {
    await fetch(`http://localhost:8000/update/${editId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: parseFloat(editAmount),
        category: editCategory,
        note: editNote,
      }),
    });

    setEditId(null);
    fetchExpenses();
  };

  // 🔥 CHATBOT
  const sendMessage = async () => {
    const res = await fetch("http://localhost:8000/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    const data = await res.json();
    setReply(data.response);
  };

  // 🔥 TOTAL
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);

  // 🔥 CHART DATA
  const chartData = [];
  const categoryMap = {};

  expenses.forEach((item) => {
    categoryMap[item.category] =
      (categoryMap[item.category] || 0) + item.amount;
  });

  for (let key in categoryMap) {
    chartData.push({ name: key, value: categoryMap[key] });
  }

  const getEmoji = (note) => {
    if (!note) return "💰";
    const text = note.toLowerCase();
    if (text.includes("pizza")) return "🍕";
    if (text.includes("burger")) return "🍔";
    if (text.includes("coffee")) return "☕";
    return "💰";
  };

  return (
    <div style={styles.container}>
      <h1>📊 Dashboard</h1>

      {/* FILTERS */}
      <select onChange={(e) => setMonth(e.target.value)} style={styles.input}>
        <option value="">All Months</option>
        <option value="2026-01">Jan</option>
        <option value="2026-02">Feb</option>
        <option value="2026-03">Mar</option>
        <option value="2026-04">Apr</option>
      </select>

      <select onChange={(e) => setCategory(e.target.value)} style={styles.input}>
        <option value="">All Categories</option>
        {categories.map((cat, i) => (
          <option key={i}>{cat}</option>
        ))}
      </select>

      <h2>Total: ₹ {total}</h2>

      {/* EDIT */}
      {editId && (
        <div style={styles.editBox}>
          <h3>Edit Expense</h3>
          <input value={editAmount} onChange={(e) => setEditAmount(e.target.value)} />
          <input value={editCategory} onChange={(e) => setEditCategory(e.target.value)} />
          <input value={editNote} onChange={(e) => setEditNote(e.target.value)} />
          <button onClick={updateExpense}>Update</button>
        </div>
      )}

      {/* 🔥 PIE CHART FIXED */}
      <PieChart width={300} height={300}>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
        >
          {chartData.map((entry, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>

        <Tooltip />
        <Legend />
      </PieChart>

      {/* LIST */}
      {expenses.map((item) => (
        <div key={item._id} style={styles.card}>
          <div style={styles.left}>
            <span style={styles.emoji}>{getEmoji(item.note)}</span>
            <div>
              <strong>₹{item.amount}</strong><br />
              📂 {item.category}<br />
              📝 {item.note}<br />
              📅 {item.date}
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => {
                setEditId(item._id);
                setEditAmount(item.amount);
                setEditCategory(item.category);
                setEditNote(item.note);
              }}
            >
              ✏️
            </button>

            <button onClick={() => deleteExpense(item._id)}>
              ❌
            </button>
          </div>
        </div>
      ))}

      {/* CHATBOT */}
      <div style={styles.chatBox}>
  <h3>🤖 Chatbot</h3>

  <div style={{ display: "flex", gap: "10px" }}>
    <input
      style={{ flex: 1, padding: "8px" }}
      value={message}
      onChange={(e) => setMessage(e.target.value)}
    />

    <button style={styles.button} onClick={sendMessage}>
      Ask
    </button>
  </div>

  {reply && (
    <div style={styles.botReply}>
      {reply.split("\n").map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </div>
  )}
</div>
    </div>
  );
}

const styles = {
  container: {
  maxWidth: "600px",
  margin: "auto",
  padding: "20px",
  background: "#f5f7fb",
  borderRadius: "12px",
},
  card: {
  display: "flex",
  justifyContent: "space-between",
  padding: "15px",
  background: "#ffffff",
  marginTop: "12px",
  borderRadius: "12px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
  alignItems: "center",
},
  left: { display: "flex", gap: "10px" },
  input: {
  width: "100%",
  padding: "10px",
  marginBottom: "10px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  outline: "none",
},
  button: {
  padding: "8px 14px",
  borderRadius: "8px",
  border: "none",
  background: "#4f46e5",
  color: "#fff",
  cursor: "pointer",
},
  emoji: {
  fontSize: "24px",
},

chatBox: {
  marginTop: "30px",
  background: "#fff",
  padding: "15px",
  borderRadius: "12px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
},

botReply: {
  marginTop: "10px",
  background: "#f1f5f9",
  padding: "10px",
  borderRadius: "10px",
},
  editBox: { background: "#ddd", padding: "10px", marginBottom: "10px" },
};

export default Dashboard;