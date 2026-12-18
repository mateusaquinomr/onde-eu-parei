const Performance = require('../models/Performance');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;
const COUNTERS = ['minutes', 'contentsCompleted', 'reviewsDone', 'manualChecks'];

const fallbackDate = () => new Date().toISOString().slice(0, 10);

const resolveStudyDate = (value) => {
    if (typeof value !== 'string' || !DATE_RE.test(value)) return fallbackDate();

    const parsed = new Date(`${value}T12:00:00Z`).getTime();
    if (isNaN(parsed) || Math.abs(parsed - Date.now()) > 2 * DAY_MS) return fallbackDate();

    return value;
};

const recordDayActivity = async (userId, date, counters) => {
    try {
        const inc = {};
        COUNTERS.forEach(key => {
            const value = Number(counters[key]);
            if (Number.isFinite(value) && value > 0) inc[key] = value;
        });

        if (Object.keys(inc).length === 0) return;

        await Performance.findOneAndUpdate(
            { userId, date: resolveStudyDate(date) },
            { $inc: inc, $set: { updatedAt: new Date() } },
            { upsert: true, setDefaultsOnInsert: true }
        );
    } catch (error) {
        console.error('Erro ao registrar dia de estudo:', error);
    }
};

const formatStudyDay = (day) => ({
    date: day.date,
    minutes: day.minutes || 0,
    contentsCompleted: day.contentsCompleted || 0,
    reviewsDone: day.reviewsDone || 0,
    manualChecks: day.manualChecks || 0,
});

const getStudyDays = async (req, res) => {
    try {
        const { from, to } = req.query;

        if (!DATE_RE.test(from || '') || !DATE_RE.test(to || '')) {
            return res.status(400).json({ message: 'Período inválido' });
        }

        const days = await Performance.find({
            userId: req.user.id,
            date: { $gte: from, $lte: to },
        }).sort({ date: 1 });

        res.json(days.map(formatStudyDay));
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar dias de estudo' });
    }
};

const registerManualCheck = async (req, res) => {
    try {
        await recordDayActivity(req.user.id, req.body.date, { manualChecks: 1 });
        res.status(204).end();
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao registrar atividade' });
    }
};

module.exports = { recordDayActivity, resolveStudyDate, getStudyDays, registerManualCheck };
