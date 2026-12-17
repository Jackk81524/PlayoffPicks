const { initializeApp } = require("firebase/app");
const { getFirestore, doc, setDoc, getDocs, collection, writeBatch, runTransaction, addDoc, deleteField } = require("firebase/firestore");
require('dotenv').config();

const {
    FIREBASE_API_KEY,
    FIREBASE_AUTH_DOMAIN,
    FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET,
    FIREBASE_MESSAGE_SENDER_ID,
    FIREBASE_APP_ID,
    FIREBASE_MEASUREMENT_ID,
} = process.env;

const firebaseConfig = {
    apiKey: FIREBASE_API_KEY,
    authDomain: FIREBASE_AUTH_DOMAIN,
    projectId: FIREBASE_PROJECT_ID,
    storageBucket: FIREBASE_STORAGE_BUCKET,
    messagingSenderId: FIREBASE_MESSAGE_SENDER_ID,
    appId: FIREBASE_APP_ID,
    measurementId: FIREBASE_MEASUREMENT_ID
};

const { season, users, feeds, schedule, standings } = require('./playoffs');
const db = getFirestore(initializeApp(firebaseConfig));
const games = collection(db, 'Picks' + season);
let refresh;
let nextRefresh = 0;

// Only merge schedule fields. Picks and Jack's manual result always survive refreshes.
async function sync() {
    const responses = await Promise.allSettled(Object.keys(feeds).map(schedule));
    const snapshot = await getDocs(games);
    const existing = new Map(snapshot.docs.map(d => [d.id, d.data()]));
    const batch = writeBatch(db);
    let changed = false;
    for (const response of responses) {
        if (response.status === 'rejected') {
            console.warn('Schedule unavailable', response.reason);
            continue;
        }
        for (const { week, id, fields } of response.value) {
            const old = existing.get(id);
            if (old?.result && !fields.result) continue;
            if (!old || Object.keys(fields).some(k => old[k] !== fields[k])) {
                batch.set(doc(games, id), { week, ...fields }, { merge: true });
                changed = true;
            }
        }
    }
    if (changed) await batch.commit();
}

async function refreshSchedule() {
    if (Date.now() < nextRefresh) return;
    if (!refresh) {
        refresh = sync().then(() => { nextRefresh = Date.now() + 60000; })
            .finally(() => { refresh = null; });
    }
    await refresh;
}

async function fetchPicksData() {
    await refreshSchedule();
    const snapshot = await getDocs(games);
    const weeks = Object.create(null);
    const rows = snapshot.docs.sort((a,b) => a.data().gameTime.localeCompare(b.data().gameTime));
    for (const row of rows) {
        const { week, marker, override, ...game } = row.data();
        weeks[week] ??= { startTime: game.gameTime, Games: {} };
        if (marker) continue;
        if (override) {
            game.result = override;
            game.score = null;
        }
        game.picks ??= {};
        weeks[week].Games[row.id] = game;
    }
    return weeks;
}

async function uploadPicksData({ Week, GameId, User, Pick }) {
    await refreshSchedule();
    const ref = doc(games, GameId);
    await runTransaction(db, async tx => {
        const game = (await tx.get(ref)).data();
        if (!game || game.week !== Week || game.marker || !users.includes(User) ||
            ![null, game.team1, game.team2].includes(Pick)) throw new Error('Invalid pick');
        if (game.started || game.result || game.override || Date.now() >= Date.parse(game.gameTime)) {
            throw new Error('Game locked. Refresh to see saved picks.');
        }
        tx.update(ref, { ['picks.' + User]: Pick });
    });
}

async function addResult({ GameId, Week, Result }) {
    const ref = doc(games, String(GameId));
    await runTransaction(db, async tx => {
        const game = (await tx.get(ref)).data();
        if (!game || game.marker || game.week !== Week || ![game.team1, game.team2, null].includes(Result)) {
            throw new Error('Invalid winner');
        }
        tx.update(ref, { override: Result ?? deleteField() });
    });
}

async function addGame({ Week, gameTime, team1, team2 }) {
    await addDoc(games, { week: Week, gameTime, team1, team2, result: null });
}

async function addWeek({ Week, startTime }) {
    await setDoc(doc(games, 'week-' + Week), { week: Week, gameTime: startTime, marker: true });
}

async function resetScores() {
    const snapshot = await getDocs(games);
    const batch = writeBatch(db);
    for (const row of snapshot.docs) batch.delete(row.ref);
    await batch.commit();
    nextRefresh = 0;
}

module.exports = { fetchPicksData, uploadPicksData, addGame, addWeek, addResult, resetScores,
    fetchStandingsData: async () => standings(await fetchPicksData()) };
