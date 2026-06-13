import express from 'express'
import cors from 'cors'
import 'dotenv/config'

import overviewRouter from './routes/overview.js'
import applicationsRouter from './routes/applications.js'
import funnelRouter from './routes/funnel.js'
import sourcesRouter from './routes/sources.js'
import weeklyRouter from './routes/weekly.js'
import atsRouter from './routes/ats.js'
import skillsRouter from './routes/skills.js'
import followupsRouter from './routes/followups.js'
import candidateRouter from './routes/candidate.js'
import titlesRouter from './routes/titles.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => res.json({ ok: true }))

app.use('/api/overview', overviewRouter)
app.use('/api/applications', applicationsRouter)
app.use('/api/funnel', funnelRouter)
app.use('/api/sources', sourcesRouter)
app.use('/api/weekly', weeklyRouter)
app.use('/api/ats', atsRouter)
app.use('/api/skills', skillsRouter)
app.use('/api/followups', followupsRouter)
app.use('/api/candidate', candidateRouter)
app.use('/api/titles', titlesRouter)

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err)
  res.status(500).json({ error: err instanceof Error ? err.message : 'Internal server error' })
})

const port = Number(process.env.PORT || 3001)
app.listen(port, () => {
  console.log(`Job tracker API listening on http://localhost:${port}`)
})
