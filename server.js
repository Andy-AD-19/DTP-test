require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const helmet = require('helmet')
const expressSanitizer = require('express-sanitizer')
const mongoSanitize = require('mongo-sanitize')
const errorHandler = require('./middleware/error')

const app = express()
const dns = require('dns')

dns.setDefaultResultOrder('ipv4first')
app.use(helmet())
app.use(cors({ origin: '*' })) // Update to Netlify URL for prod
app.use(express.json())
app.use(expressSanitizer())
app.use((req, res, next) => {
	req.body = mongoSanitize(req.body)
	next()
})

app.use('/api/auth', require('./routes/auth'))
app.use('/api/dtps', require('./routes/dtps'))
app.use('/api/profile', require('./routes/profile'))
app.use('/api/stats', require('./routes/stats'))

app.use(errorHandler)

mongoose
	.connect(process.env.MONGO_URI)
	.then(() => {
		console.log('MongoDB connected')
		const port = process.env.PORT || 5000
		app.listen(port, '0.0.0.0', () => console.log(`Server on port ${port}`))
	})
	.catch((err) => console.error('MongoDB connection error:', err))
