const mongoose = require('mongoose');
const Planner = require('../models/Planner');
const PlannerSession = require('../models/PlannerSession');
const Topic = require('../models/Topic');

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const toMinutes = (time) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
};

const formatPlanner = (planner) => ({
    id: planner ? planner._id : null,
    slots: planner
        ? planner.slots.map((slot) => ({
            id: slot._id,
            weekday: slot.weekday,
            startTime: slot.startTime,
            endTime: slot.endTime,
            topicId: slot.topicId,
        }))
        : [],
    updatedAt: planner ? planner.updatedAt : null,
});

const formatSession = (session) => ({
    id: session._id,
    slotId: session.slotId,
    date: session.date,
    topicId: session.topicId,
    startTime: session.startTime,
    endTime: session.endTime,
    plannedMinutes: session.plannedMinutes,
    studiedMinutes: session.studiedMinutes,
    completed: session.completed,
    completedAt: session.completedAt,
});

const validateSlots = (slots) => {
    if (!Array.isArray(slots)) return 'Formato de cronograma inválido';

    for (const slot of slots) {
        if (!Number.isInteger(slot.weekday) || slot.weekday < 0 || slot.weekday > 6) {
            return 'Dia da semana inválido';
        }
        if (!TIME_RE.test(slot.startTime || '') || !TIME_RE.test(slot.endTime || '')) {
            return 'Horário inválido';
        }
        if (toMinutes(slot.endTime) <= toMinutes(slot.startTime)) {
            return 'O horário final deve ser maior que o inicial';
        }
        if (!mongoose.Types.ObjectId.isValid(slot.topicId)) {
            return 'Tópico inválido';
        }
    }

    for (let day = 0; day <= 6; day++) {
        const daySlots = slots
            .filter((slot) => slot.weekday === day)
            .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));

        for (let i = 1; i < daySlots.length; i++) {
            if (toMinutes(daySlots[i].startTime) < toMinutes(daySlots[i - 1].endTime)) {
                return 'Existem horários sobrepostos no mesmo dia';
            }
        }
    }

    return null;
};

const getPlanner = async (req, res) => {
    try {
        const planner = await Planner.findOne({ userId: req.user.id });
        res.json(formatPlanner(planner));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro no servidor' });
    }
};

const savePlanner = async (req, res) => {
    try {
        const slots = req.body.slots;
        const validationError = validateSlots(slots);

        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const topicIds = [...new Set(slots.map((slot) => String(slot.topicId)))];
        const ownedCount = await Topic.countDocuments({ _id: { $in: topicIds }, userId: req.user.id });

        if (ownedCount !== topicIds.length) {
            return res.status(400).json({ message: 'Tópico não encontrado' });
        }

        const existing = await Planner.findOne({ userId: req.user.id });
        const existingIds = new Set(existing ? existing.slots.map((slot) => String(slot._id)) : []);

        const nextSlots = slots.map((slot) => {
            const keepId = slot.id && existingIds.has(String(slot.id));
            return {
                ...(keepId ? { _id: slot.id } : {}),
                weekday: slot.weekday,
                startTime: slot.startTime,
                endTime: slot.endTime,
                topicId: slot.topicId,
            };
        });

        const planner = await Planner.findOneAndUpdate(
            { userId: req.user.id },
            { $set: { slots: nextSlots, updatedAt: new Date() } },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );

        res.json(formatPlanner(planner));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro no servidor' });
    }
};

const getSessions = async (req, res) => {
    try {
        const { from, to } = req.query;

        if (!DATE_RE.test(from || '') || !DATE_RE.test(to || '')) {
            return res.status(400).json({ message: 'Período inválido' });
        }

        const sessions = await PlannerSession.find({
            userId: req.user.id,
            date: { $gte: from, $lte: to },
        });

        res.json(sessions.map(formatSession));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro no servidor' });
    }
};

const findSlotForDate = async (userId, slotId, date) => {
    if (!DATE_RE.test(date)) return { error: 'Data inválida' };

    const planner = await Planner.findOne({ userId });
    const slot = planner && planner.slots.id(slotId);

    if (!slot) return { error: 'Horário não encontrado', status: 404 };

    const [year, month, day] = date.split('-').map(Number);
    const weekday = new Date(year, month - 1, day).getDay();

    if (weekday !== slot.weekday) return { error: 'Data não corresponde ao dia do horário' };

    return { slot };
};

const upsertSession = async (userId, slot, date, update) => {
    const plannedMinutes = toMinutes(slot.endTime) - toMinutes(slot.startTime);

    return PlannerSession.findOneAndUpdate(
        { userId, slotId: String(slot._id), date },
        {
            ...update,
            $setOnInsert: {
                topicId: slot.topicId,
                startTime: slot.startTime,
                endTime: slot.endTime,
                plannedMinutes,
            },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
    );
};

const addMinutes = async (req, res) => {
    try {
        const { slotId, date } = req.params;
        const minutes = Number(req.body.minutes);

        if (!Number.isFinite(minutes) || minutes <= 0) {
            return res.status(400).json({ message: 'Minutos inválidos' });
        }

        const { slot, error, status } = await findSlotForDate(req.user.id, slotId, date);
        if (error) return res.status(status || 400).json({ message: error });

        const session = await upsertSession(req.user.id, slot, date, { $inc: { studiedMinutes: minutes } });

        res.json(formatSession(session));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro no servidor' });
    }
};

const setCompleted = async (req, res) => {
    try {
        const { slotId, date } = req.params;
        const completed = req.body.completed !== false;

        const { slot, error, status } = await findSlotForDate(req.user.id, slotId, date);
        if (error) return res.status(status || 400).json({ message: error });

        const session = await upsertSession(req.user.id, slot, date, {
            $set: { completed, completedAt: completed ? new Date() : null },
        });

        res.json(formatSession(session));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro no servidor' });
    }
};

module.exports = { getPlanner, savePlanner, getSessions, addMinutes, setCompleted };
