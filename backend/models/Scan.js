const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
    admin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    target: {
        type: String,
        required: [true, 'Please add a target IP or domain'],
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'completed', 'failed'],
        default: 'pending',
    },
    scanType: {
        type: String,
        default: 'Quick Scan',
    },
    results: [
        {
            port: String,
            protocol: String,
            state: String,
            service: String,
            version: String,
            riskLevel: {
                type: String,
                enum: ['Low', 'Medium', 'High', 'Critical'],
                default: 'Low',
            }
        }
    ],
    overallRisk: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: 'Low',
    },
    rawOutput: String,
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Scan', scanSchema);
