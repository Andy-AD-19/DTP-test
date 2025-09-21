const express = require('express')
const router = express.Router()
const { protect, admin } = require('../middleware/auth')
const DTP = require('../models/DTP')

router.use(protect, admin)

router.get('/', async (req, res) => {
	try {
		const total = await DTP.countDocuments()
		const open = await DTP.countDocuments({ status: 'Open' })
		const underReview = await DTP.countDocuments({ status: 'Under review' })
		const resolved = await DTP.countDocuments({ status: 'Resolved' })

		const byCategory = await DTP.aggregate([
			{ $group: { _id: '$category', count: { $sum: 1 } } },
		])

		const bySeverity = await DTP.aggregate([
			{ $group: { _id: '$severity', count: { $sum: 1 } } },
		])

		const resolutionTimes = await DTP.aggregate([
			{ $match: { status: 'Resolved', resolvedAt: { $exists: true } } },
			{
				$project: {
					month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
					resolutionTime: {
						$divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 86400000],
					},
				},
			},
			{
				$group: {
					_id: '$month',
					avgTime: { $avg: '$resolutionTime' },
				},
			},
			{ $sort: { _id: 1 } },
		])

		res.json({
			counts: { total, open, underReview, resolved },
			byCategory,
			bySeverity,
			resolutionTimes,
		})
	} catch (err) {
		console.error('Stats error:', err)
		res.status(500).json({ msg: 'Server error' })
	}
})

module.exports = router
