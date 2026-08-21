import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { env } from './config/env.js'
import routes from './routes/index.js'
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js'

export const app = express()

app.use(helmet())
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
)
app.use(express.json({ limit: '2mb' }))
app.use(cookieParser())
app.use(morgan(env.isProduction ? 'combined' : 'dev'))

app.use('/api', routes)

app.use(notFoundHandler)
app.use(errorHandler)
