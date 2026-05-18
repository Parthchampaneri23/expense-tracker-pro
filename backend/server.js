const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

let expenses = [];

app.get("/api/expenses", (req, res) => {
  res.json(expenses);
});

app.post("/api/expenses", (req, res) => {
  const newExpense = req.body;

  expenses.push(newExpense);

  res.json({
    message: "Expense Added",
    expenses,
  });
});

app.delete("/api/expenses/:id", (req, res) => {
  const id = Number(req.params.id);

  expenses = expenses.filter(
    (item) => item.id !== id
  );

  res.json({
    message: "Expense Deleted",
    expenses,
  });
});

const port = process.env.PORT || 5000;

const server = app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Please stop the other process or choose a different port.`);
  } else {
    console.error("Server error:", error);
  }
  process.exit(1);
});