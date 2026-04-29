import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AddExpense() {
  const navigate = useNavigate();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");

  const handleSubmit = async () => {
    try {
      if (!amount || !category || !note) {
        alert("Please fill all fields");
        return;
      }

      const data = {
        amount: parseFloat(amount),
        category,
        note,
      };

      await fetch("http://127.0.0.1:8000/add-expense", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      setAmount("");
      setCategory("");
      setNote("");

      navigate("/dashboard");
    } catch (err) {
      console.log(err);
      alert("Error adding expense");
    }
  };

  return (
    <div style={styles.container}>
      <h1>💸 Add Expense</h1>

      <input
        style={styles.input}
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <input
        style={styles.input}
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />

      <input
        style={styles.input}
        placeholder="Note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      <button style={styles.button} onClick={handleSubmit}>
        Add Expense
      </button>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "450px",
    margin: "50px auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    background: "#eef2ff",
    padding: "25px",
    borderRadius: "16px",
  },
  input: {
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
  },
  button: {
    padding: "12px",
    border: "none",
    borderRadius: "8px",
    background: "#6366f1",
    color: "white",
    cursor: "pointer",
  },
};

export default AddExpense;