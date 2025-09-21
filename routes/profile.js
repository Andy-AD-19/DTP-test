const express = require('express')
const router = express.Router()
const { protect } = require('../middleware/auth')
const User = require('../models/User')

router.use(protect)

router.get('/', async (req, res) => {
	try {
		const user = await User.findById(req.user.id).select('-hashedPassword')
		if (!user) return res.status(404).json({ msg: 'User not found' })
		res.json(user)
	} catch (err) {
		console.error('Profile get error:', err)
		res.status(500).json({ msg: 'Server error' })
	}
})

router.put('/', async (req, res) => {
	const { name, email } = req.body
	if (!name && !email) return res.status(400).json({ msg: 'Missing fields' })
	try {
		const user = await User.findByIdAndUpdate(
			req.user.id,
			{ name, email },
			{ new: true }
		).select('-hashedPassword')
		res.json(user)
	} catch (err) {
		console.error('Profile update error:', err)
		res.status(500).json({ msg: 'Server error' })
	}
})

module.exports = router
