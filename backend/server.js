const express = require("express");
const cors = require("cors");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Demo storage: tickets remain available while the server is running.
// Restarting the server clears this in-memory list.
let tickets = [
  {
    id: randomUUID(),
    title: "Unable to login",
    description: "Login issue",
    priority: "HIGH",
    status: "OPEN",
    category: "TECHNICAL"
  }
];

const allowedPriorities = ["LOW", "MEDIUM", "HIGH"];
const allowedStatuses = ["OPEN", "IN_PROGRESS", "RESOLVED"];
const allowedCategories = ["TECHNICAL", "BILLING", "GENERAL"];

function validateTicket(data, partial = false) {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Request body must be a JSON object."];
  }

  const requiredFields = ["title", "description", "priority", "status", "category"];

  for (const field of requiredFields) {
    if (!partial && (data[field] === undefined || data[field] === null || data[field] === "")) {
      errors.push(`${field} is required.`);
    }
  }

  if (data.title !== undefined &&
      (typeof data.title !== "string" || !data.title.trim())) {
    errors.push("title must be a non-empty string.");
  }

  if (data.description !== undefined &&
      (typeof data.description !== "string" || !data.description.trim())) {
    errors.push("description must be a non-empty string.");
  }

  if (data.priority !== undefined && !allowedPriorities.includes(data.priority)) {
    errors.push(`priority must be one of: ${allowedPriorities.join(", ")}.`);
  }

  if (data.status !== undefined && !allowedStatuses.includes(data.status)) {
    errors.push(`status must be one of: ${allowedStatuses.join(", ")}.`);
  }

  if (data.category !== undefined && !allowedCategories.includes(data.category)) {
    errors.push(`category must be one of: ${allowedCategories.join(", ")}.`);
  }

  return errors;
}

function cleanTicket(data) {
  return {
    title: data.title.trim(),
    description: data.description.trim(),
    priority: data.priority,
    status: data.status,
    category: data.category
  };
}

app.get("/", (req, res) => {
  res.status(200).json({ message: "Ticketing Tool API is running." });
});

// Create a ticket
app.post("/api/tickets", (req, res) => {
  const errors = validateTicket(req.body);
  if (errors.length) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  const ticket = { id: randomUUID(), ...cleanTicket(req.body) };
  tickets.push(ticket);
  return res.status(201).json({ message: "Ticket created successfully.", ticket });
});

// Get all tickets
app.get("/api/tickets", (req, res) => {
  return res.status(200).json({ count: tickets.length, tickets });
});

// Get one ticket
app.get("/api/tickets/:id", (req, res) => {
  const ticket = tickets.find(item => item.id === req.params.id);
  if (!ticket) {
    return res.status(404).json({ message: "Ticket not found." });
  }
  return res.status(200).json({ ticket });
});

// Update a ticket (PUT: all ticket fields are required)
app.put("/api/tickets/:id", (req, res) => {
  const ticketIndex = tickets.findIndex(item => item.id === req.params.id);
  if (ticketIndex === -1) {
    return res.status(404).json({ message: "Ticket not found." });
  }

  const errors = validateTicket(req.body);
  if (errors.length) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  tickets[ticketIndex] = {
    id: req.params.id,
    ...cleanTicket(req.body)
  };

  return res.status(200).json({
    message: "Ticket updated successfully.",
    ticket: tickets[ticketIndex]
  });
});

// Delete a ticket
app.delete("/api/tickets/:id", (req, res) => {
  const ticketIndex = tickets.findIndex(item => item.id === req.params.id);
  if (ticketIndex === -1) {
    return res.status(404).json({ message: "Ticket not found." });
  }

  const deletedTicket = tickets.splice(ticketIndex, 1)[0];
  return res.status(200).json({
    message: "Ticket deleted successfully.",
    ticket: deletedTicket
  });
});

// Handle malformed JSON and unexpected errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON request body." });
  }

  console.error(err);
  return res.status(500).json({ message: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Ticketing Tool API running at http://localhost:${PORT}`);
});
