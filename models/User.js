const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
	name: { type: String, required: true },
	email: { type: String, required: true, unique: true, lowercase: true },
	password: { type: String, required: true },
	role: { type: String, enum: ['user', 'admin'], default: 'user' },
	createdAt: { type: Date, default: Date.now },
})

userSchema.pre('save', async function (next) {
	if (!this.isModified('password')) return next()
	try {
		console.log('Hashing password for:', this.email) // Debug
		const salt = await bcrypt.genSalt(10)
		this.password = await bcrypt.hash(this.password, salt)
		console.log('Hashed password:', this.password) // Debug
		next()
	} catch (error) {
		console.error('Password hashing error:', error)
		next(error)
	}
})

userSchema.methods.comparePassword = async function (candidatePassword) {
	if (!this.password) {
		console.error('No password set for user:', this.email)
		throw new Error('No password set for this user')
	}
	return await bcrypt.compare(candidatePassword, this.password)
}

module.exports = mongoose.model('User', userSchema)
