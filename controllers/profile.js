const User = require('../models/User')

const getProfile = async (req, res) => {
	const user = await User.findById(req.user.id).select('-hashedPassword')
	res.json(user)
}

const updateProfile = async (req, res) => {
	const { name, email } = req.body
	const updates = {}
	if (name) updates.name = name
	if (email) updates.email = email

	const user = await User.findByIdAndUpdate(req.user.id, updates, {
		new: true,
	}).select('-hashedPassword')
	res.json(user)
}

module.exports = { getProfile, updateProfile }
