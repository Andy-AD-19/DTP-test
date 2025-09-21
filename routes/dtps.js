const express = require('express')
const router = express.Router()
const { protect, admin } = require('../middleware/auth')
const DTP = require('../models/DTP')

router.use(protect)

router.post('/', async (req, res) => {
	const { patientId, category, description, severity } = req.body
	if (!category || !description || !severity)
		return res.status(400).json({ msg: 'Missing fields' })
	try {
		const dtp = await DTP.create({
			reporterId: req.user.id,
			patientId,
			category,
			description,
			severity,
		})
		res.status(201).json(dtp)
	} catch (err) {
		console.error('DTP create error:', err)
		res.status(500).json({ msg: 'Server error' })
	}
})

router.get('/mine', async (req, res) => {
	try {
		const dtps = await DTP.find({ reporterId: req.user.id }).sort('-createdAt')
		res.json(dtps)
	} catch (err) {
		console.error('DTPs mine error:', err)
		res.status(500).json({ msg: 'Server error' })
	}
})

router.get('/', admin, async (req, res) => {
	const { status, severity, category } = req.query
	const query = {}
	if (status) query.status = status
	if (severity) query.severity = severity
	if (category) query.category = category
	try {
		const dtps = await DTP.find(query)
			.sort('-createdAt')
			.populate('reporterId', 'name email')
		res.json(dtps)
	} catch (err) {
		console.error('DTPs all error:', err)
		res.status(500).json({ msg: 'Server error' })
	}
})

router.patch('/:id/status', admin, async (req, res) => {
	const { id } = req.params
	const { status, adminNotes } = req.body
	if (!status) return res.status(400).json({ msg: 'Missing status' })
	try {
		const dtp = await DTP.findByIdAndUpdate(
			id,
			{ status, adminNotes },
			{ new: true }
		)
		if (!dtp) return res.status(404).json({ msg: 'Not found' })
		res.json(dtp)
	} catch (err) {
		console.error('DTP update error:', err)
		res.status(500).json({ msg: 'Server error' })
	}
})

module.exports = router
