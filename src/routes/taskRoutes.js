
const express = require("express");

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    searchTasks,
    getTasksByAssignee
} = require("../controllers/taskController");

const validateTask = require("../middleware/validateTask");

const router = express.Router();

// CREATE
router.post("/", validateTask, createTask);

// READ ALL + FILTERING
router.get("/", getTasks);

// SEARCH
router.get("/search", searchTasks);

// ASSIGNEE FILTERING
router.get("/assignee/:name", getTasksByAssignee);

// READ BY ID
router.get("/:id", getTaskById);

// UPDATE
router.put("/:id", validateTask, updateTask);

// DELETE
router.delete("/:id", deleteTask);

module.exports = router;
