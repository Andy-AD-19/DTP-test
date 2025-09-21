const DTP = require('../models/DTP')
const { DateTime } = require('luxon') // Install: npm install luxon

const getStats = async (req, res) => {
	const total = await DTP.countDocuments()
	const open = await DTP.countDocuments({ status: 'Open' })
	const underReview = await DTP.countDocuments({ status: 'Under review' })
	const resolved = await DTP.countDocuments({ status: 'Resolved' })

	// By category (aggregate counts)
	const byCategory = await DTP.aggregate([
		{ $group: { _id: '$category', count: { $sum: 1 } } },
	])

	// By severity
	const bySeverity = await DTP.aggregate([
		{ $group: { _id: '$severity', count: { $sum: 1 } } },
	])

	// Avg resolution time over months (for line chart)
	const resolutionTimes = await DTP.aggregate([
		{ $match: { status: 'Resolved', resolvedAt: { $exists: true } } },
		{
			$project: {
				month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
				resolutionTime: {
					$divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 86400000],
				}, // Days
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
}

module.exports = { getStats }
