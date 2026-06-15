import express from "express";
import * as taskService from '../service/taskservice.js';

const router = express.Router();

router.post("/createevent", async (req, res) => {
    res.json(await taskService.createEvent(req.body, req.headers["token"]));
});

router.get("/getalltasks/:PAGE/:SIZE", async (req, res) => {
    res.json(await taskService.getAllTasks(req.params.PAGE, req.params.SIZE, req.headers["token"]));
});

router.get("/gettask/:ID", async (req, res) => {
    res.json(await taskService.getTask(req.params.ID, req.headers["token"]));
});

router.put("/updatetask/:ID", async (req, res) => {
    res.json(await taskService.updateTask(req.params.ID, req.body, req.headers["token"]));
});

router.delete("/deletetask/:ID", async (req, res) => {
    res.json(await taskService.deleteTask(req.params.ID, req.headers["token"]));
});



export default router;