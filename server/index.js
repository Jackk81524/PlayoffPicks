const { uploadPicksData, fetchPicksData, addGame, fetchStandingsData, addResult, addWeek, resetScores } = require("./firebase");
const express = require('express')
const cors = require('cors');

const app = express()
app.use(express.json());

const allowedOrigins = [
    'http://localhost:3000', 
    'https://playoff-picks-client.vercel.app',
    'https://playoff-picks.vercel.app',
    'https://playoff-picks-97jl.vercel.app'
];

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
    }, 
    methods: ['GET', 'POST'], 
    allowedHeaders: ['Content-Type', 'Authorization', 'Access-Control-Allow-Origin'], 
};
  
app.use(cors(corsOptions));

function endpoint(action) {
    return async (req, res) => {
        try {
            res.set('Cache-Control', 'no-store');
            const result = await action(req.body);
            res.json(result ?? { result: 'Success' });
        } catch (error) {
            console.error(error);
            if (error.message.startsWith('Game locked')) return res.status(409).json({ error: error.message });
            res.status(500).json({ error: 'Could not complete request' });
        }
    };
}
app.get('/api/allData', endpoint(async () => ({ Weeks: await fetchPicksData() })));
app.get('/api/getStandings', endpoint(fetchStandingsData));
app.post('/api/updatePick', endpoint(uploadPicksData));
app.post('/api/addGame', endpoint(addGame));
app.post('/api/addResult', endpoint(addResult));
app.post('/api/addWeek', endpoint(addWeek));
app.post('/api/resetScores', (req, res, next) => {
    if (req.body?.user !== 'Jack') return res.sendStatus(403);
    next();
}, endpoint(resetScores));

if (require.main === module) app.listen(5001);
module.exports = app;
