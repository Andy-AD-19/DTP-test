const express = require('express')
const router = express.Router()
const User = require('../models/User')
const jwt = require('jsonwebtoken')

router.post('/register', async (req, res) => {
	const { name, email, password } = req.body
	if (!name || !email || !password)
		return res.status(400).json({ msg: 'Missing fields' })
	try {
		const existing = await User.findOne({ email })
		if (existing) return res.status(400).json({ msg: 'User exists' })
		const user = new User({ name, email, hashedPassword: password })
		await user.save()
		const token = jwt.sign(
			{ id: user._id, role: user.role },
			process.env.JWT_SECRET,
			{ expiresIn: '1h' }
		)
		res
			.status(201)
			.json({ token, user: { id: user._id, name, email, role: user.role } })
	} catch (err) {
		console.error('Register error:', err)
		res.status(500).json({ msg: 'Server error' })
	}
})

router.post('/login', async (req, res) => {
	const { email, password } = req.body
	if (!email || !password)
		return res.status(400).json({ msg: 'Missing fields' })
	try {
		const user = await User.findOne({ email })
		if (!user || !(await user.comparePassword(password)))
			return res.status(401).json({ msg: 'Invalid credentials' })
		const token = jwt.sign(
			{ id: user._id, role: user.role },
			process.env.JWT_SECRET,
			{ expiresIn: '1h' }
		)
		res.json({
			token,
			user: { id: user._id, name: user.name, email, role: user.role },
		})
	} catch (err) {
		console.error('Login error:', err)
		res.status(500).json({ msg: 'Server error' })
	}
})

module.exports = router
