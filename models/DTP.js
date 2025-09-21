const mongoose = require('mongoose')

const dtpSchema = new mongoose.Schema({
	reporterId: {
		type: mongoose.Schema.Types.ObjectId,
		ref: 'User',
		required: true,
	},
	patientId: { type: String },
	category: { type: String, required: true },
	description: { type: String, required: true },
	severity: { type: Number, enum: [1, 2, 3, 4], required: true },
	status: {
		type: String,
		enum: ['Open', 'Under review', 'Resolved'],
		default: 'Open',
	},
	adminNotes: { type: String, default: '' },
	createdAt: { type: Date, default: Date.now },
	updatedAt: { type: Date, default: Date.now },
	resolvedAt: { type: Date },
})

dtpSchema.pre('save', function (next) {
	this.updatedAt = Date.now()
	if (this.status === 'Resolved' && !this.resolvedAt) {
		this.resolvedAt = Date.now()
	}
	next()
})

module.exports = mongoose.model('DTP', dtpSchema)
