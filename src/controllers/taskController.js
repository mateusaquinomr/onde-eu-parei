const Task = require('../models/Task');

const DAY_MS = 24 * 60 * 60 * 1000;

const getAllTasks = async (req, res) => {
    try {
        const { recentDays, completed, before, limit } = req.query;
        const filter = { userId: req.user.id };
        let sort = { createdAt: -1 };

        if (recentDays !== undefined) {
            const days = Math.max(1, parseInt(recentDays, 10) || 7);
            const since = new Date(Date.now() - days * DAY_MS);
            filter.$or = [
                { completed: false },
                { completed: { $exists: false } },
                { completedAt: { $gte: since } },
            ];
        } else if (completed === 'true') {
            filter.completed = true;
            sort = { completedAt: -1 };

            if (before) {
                const beforeDate = new Date(before);
                if (isNaN(beforeDate.getTime())) {
                    return res.status(400).json({ message: 'Data inválida' });
                }
                filter.$or = [
                    { completedAt: { $lt: beforeDate } },
                    { completedAt: null },
                ];
            }
        } else if (completed === 'false') {
            filter.completed = false;
        }

        let query = Task.find(filter).sort(sort);

        if (limit !== undefined) {
            const max = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
            query = query.limit(max);
        }

        const tasks = await query;
        res.json(tasks);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar tarefas' });
    }
};

const createTask = async (req, res) => {
    try {
        const { title, description, dueDate, editalId } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Título da tarefa é obrigatório' });
        }

        const newTask = new Task({
            userId: req.user.id,
            title: title.trim(),
            description,
            dueDate,
            editalId: editalId || null,
            createdAt: new Date()
        });

        await newTask.save();
        res.status(201).json(newTask);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao criar tarefa' });
    }
};

const updateTask = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || id === 'undefined') {
            return res.status(400).json({ message: 'ID da tarefa inválido' });
        }

        const task = await Task.findOne({ _id: id, userId: req.user.id });
        if (!task) {
            return res.status(404).json({ message: 'Tarefa não encontrada' });
        }

        const allowedUpdates = ['title', 'description', 'dueDate', 'completed', 'editalId'];
        allowedUpdates.forEach(field => {
            if (req.body[field] !== undefined) {
                task[field] = req.body[field];
            }
        });

        if (req.body.completed === true && !task.completedAt) {
            task.completedAt = new Date();
        } else if (req.body.completed === false) {
            task.completedAt = undefined;
        }

        await task.save();
        res.json(task);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao atualizar tarefa' });
    }
};

const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || id === 'undefined') {
            return res.status(400).json({ message: 'ID da tarefa inválido' });
        }

        const task = await Task.findOneAndDelete({ _id: id, userId: req.user.id });
        if (!task) {
            return res.status(404).json({ message: 'Tarefa não encontrada' });
        }

        res.json({ message: 'Tarefa deletada com sucesso' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao deletar tarefa' });
    }
};

module.exports = {
    getAllTasks,
    createTask,
    updateTask,
    deleteTask
};