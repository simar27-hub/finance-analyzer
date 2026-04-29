import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import AddExpense from "./AddExpense";
import Dashboard from "./Dashboard";

function App() {
  return (
    <Router>
      <div style={styles.nav}>
        <Link to="/" style={styles.link}>Add Expense</Link>
        <Link to="/dashboard" style={styles.link}>Dashboard</Link>
      </div>

      <Routes>
        <Route path="/" element={<AddExpense />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}

const styles = {
  nav: {
    display: "flex",
    gap: "20px",
    justifyContent: "center",
    padding: "20px",
    background: "#6366f1",
  },
  link: {
    color: "white",
    textDecoration: "none",
    fontWeight: "bold",
  },
};

export default App;