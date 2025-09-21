const User = require('../models/User')
const jwt = require('jsonwebtoken')

/*-----------------------------------------------------------
 * Register
 *----------------------------------------------------------*/
const register = async (req, res) => {
	const { name, email, password } = req.body

	// Basic validation
	if (!name || !email || !password) {
		return res.status(400).json({ message: 'Missing fields' })
	}

	// Email format validation
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
	if (!emailRegex.test(email)) {
		return res.status(400).json({ message: 'Invalid email format' })
	}

	// Password length validation
	if (password.length < 6) {
		return res
			.status(400)
			.json({ message: 'Password must be at least 6 characters' })
	}

	try {
		// Duplicate check
		const existing = await User.findOne({ email: email.toLowerCase() })
		if (existing)
			return res.status(400).json({ message: 'User already exists' })

		// Create user (pre-save hook hashes the password)
		const user = await User.create({
			name,
			email: email.toLowerCase(),
			password,
		})

		// Build & send JWT
		if (!process.env.JWT_SECRET || !process.env.JWT_EXPIRY) {
			throw new Error('JWT configuration missing')
		}

		const token = jwt.sign(
			{ id: user._id, role: user.role },
			process.env.JWT_SECRET,
			{ expiresIn: process.env.JWT_EXPIRY }
		)

		res.status(201).json({
			token,
			user: {
				id: user._id,
				name: user.name,
				email: user.email,
				role: user.role,
			},
		})
	} catch (err) {
		console.error('Register error:', err)
		res.status(500).json({
			message: 'Server error',
			...(process.env.NODE_ENV !== 'production' && { error: err.message }),
		})
	}
}

/*-----------------------------------------------------------
 * Login
 *----------------------------------------------------------*/
const login = async (req, res) => {
	const { email, password } = req.body

	// Basic validation
	if (!email || !password) {
		return res.status(400).json({ message: 'Missing email or password' })
	}

	try {
		const user = await User.findOne({ email: email.toLowerCase() }).select(
			'name email role password'
		)
		if (!user) {
			return res.status(400).json({ message: 'User not found' })
		}

		if (process.env.NODE_ENV !== 'production') {
			console.log('User found:', user)
		}

		const isMatch = await user.comparePassword(password)
		if (!isMatch) {
			return res.status(400).json({ message: 'Invalid credentials' })
		}

		// Build & send JWT
		if (!process.env.JWT_SECRET || !process.env.JWT_EXPIRY) {
			throw new Error('JWT configuration missing')
		}

		const token = jwt.sign(
			{ id: user._id, role: user.role },
			process.env.JWT_SECRET,
			{ expiresIn: process.env.JWT_EXPIRY }
		)

		res.status(200).json({
			token,
			user: {
				id: user._id,
				name: user.name,
				email: user.email,
				role: user.role,
			},
		})
	} catch (err) {
		console.error('Login error:', err)
		res.status(500).json({
			message: 'Server error',
			...(process.env.NODE_ENV !== 'production' && { error: err.message }),
		})
	}
}

module.exports = { register, login }
