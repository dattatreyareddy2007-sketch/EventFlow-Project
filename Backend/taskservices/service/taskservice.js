import Tasks from "../models/tasks.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const SECRETE_KEY = process.env.SECRETE_KEY;

export async function createEvent(data, token) {
    let response;
    try {
        const payload = jwt.verify(token, SECRETE_KEY);
        data.createdby = payload.crid;
        await Tasks.create(data);
        response = { code: 200, message: "New task has been created" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

export async function getAllTasks(page, size, token) {
    let response;
    try {
        jwt.verify(token, SECRETE_KEY);
        page = parseInt(page);
        size = parseInt(size);
        const total = await Tasks.countDocuments();
        const tasks = await Tasks.find()
            .skip((page - 1) * size)
            .limit(size);
        response = {
            code: 200,
            page: page,
            size: size,
            totalpages: Math.ceil(total / size),
            tasks: tasks
        };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

export async function getTask(id, token) {
    let response;
    try {
        jwt.verify(token, SECRETE_KEY);
        const task = await Tasks.findById(id);
        response = { code: 200, task: task };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

export async function updateTask(id, data, token) {
    let response;
    try {
        jwt.verify(token, SECRETE_KEY);
        await Tasks.findByIdAndUpdate(id, data);
        response = { code: 200, message: "Task has been updated" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

export async function deleteTask(id, token) {
    let response;
    try {
        jwt.verify(token, SECRETE_KEY);
        await Tasks.findByIdAndDelete(id);
        response = { code: 200, message: "Task has been deleted" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}
export async function vectorSearch(query, token)
{
    let response;
    try
    {
        const payload = jwt.verify(token, SECRETE_KEY); //Authoeization

        const queryVector = await vectorService.generateVector(query);

        const tasks = await Tasks.find({createdby: payload.crid});

        const searchResult = tasks.map(task=>{
            const similiraty = vectorService.cosineSimilarity(queryVector, task.vector);
            console.log(task.title, similiraty);
            return {...task._doc, similiraty};
        })
        .filter(task => task.similiraty > 0.10)
        .sort((a,b)=>b.similiraty - a.similiraty)
        .slice(0, 5);

        response = {code: 200, tasks: searchResult};
    }catch(e)
    {
        response = {code: 500, message: e.message};
    }
    return response;
}