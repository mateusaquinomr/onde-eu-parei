const mongoose = require('mongoose');

const plannerSlotSchema = new mongoose.Schema({
    weekday: { type: Number, required: true, min: 0, max: 6 },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
});

const plannerSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    slots: { type: [plannerSlotSchema], default: [] },
    updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.models.Planner || mongoose.model('Planner', plannerSchema);
