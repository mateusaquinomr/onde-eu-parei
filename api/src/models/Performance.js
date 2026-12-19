const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    minutes: { type: Number, default: 0 },
    contentsCompleted: { type: Number, default: 0 },
    reviewsDone: { type: Number, default: 0 },
    manualChecks: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now },
});

performanceSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.models.Performance || mongoose.model('Performance', performanceSchema);
