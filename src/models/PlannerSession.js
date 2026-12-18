const mongoose = require('mongoose');

const plannerSessionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    slotId: { type: String, required: true },
    date: { type: String, required: true },
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    plannedMinutes: { type: Number, required: true, min: 0 },
    studiedMinutes: { type: Number, default: 0, min: 0 },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
});

plannerSessionSchema.index({ userId: 1, slotId: 1, date: 1 }, { unique: true });
plannerSessionSchema.index({ userId: 1, date: 1 });

module.exports = mongoose.models.PlannerSession || mongoose.model('PlannerSession', plannerSessionSchema);
