const DTP = require('../models/DTP')

const createDTP = async (req, res) => {
	const { patientId, category, description, severity } = req.body
	if (!category || !description || !severity)
		return res.status(400).json({ msg: 'Missing fields' })

	const dtp = await DTP.create({
		reporterId: req.user.id,
		patientId,
		category,
		description,
		severity,
	})
	res.status(201).json(dtp)
}

const getMyDTPs = async (req, res) => {
	const dtps = await DTP.find({ reporterId: req.user.id }).sort('-createdAt')
	res.json(dtps)
}

const getAllDTPs = async (req, res) => {
	const { status, severity, category } = req.query
	const query = {}
	if (status) query.status = status
	if (severity) query.severity = severity
	if (category) query.category = category

	const dtps = await DTP.find(query)
		.sort('-createdAt')
		.populate('reporterId', 'name email')
	res.json(dtps)
}

const updateDTPStatus = async (req, res) => {
	const { id } = req.params
	const { status, adminNotes } = req.body
	if (!status) return res.status(400).json({ msg: 'Missing status' })

	const dtp = await DTP.findByIdAndUpdate(
		id,
		{ status, adminNotes },
		{ new: true }
	)
	if (!dtp) return res.status(404).json({ msg: 'Not found' })
	res.json(dtp)
}

module.exports = { createDTP, getMyDTPs, getAllDTPs, updateDTPStatus }
