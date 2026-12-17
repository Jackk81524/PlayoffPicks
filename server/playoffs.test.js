const test = require('node:test');
const assert = require('node:assert/strict');
const { normalize, season, standings } = require('./playoffs');

function fixture() {
    return {
        season: { year: season, type: 3 }, id: '42', date: '2026-12-19T01:00Z',
        competitions: [{
            timeValid: true, notes: [{ headline: 'College Football Playoff First Round Game' }],
            competitors: [
                { homeAway: 'home', team: { shortDisplayName: 'BYU' }, score: '31', winner: true },
                { homeAway: 'away', team: { shortDisplayName: 'Indiana' }, score: '24', winner: false }
            ]
        }],
        status: { type: { name: 'STATUS_FINAL', completed: true, state: 'post' } }
    };
}

test('only confirmed playoff games, no live winners or Pro Bowl', () => {
    const event = fixture();
    const game = normalize(event, 'cfp');
    assert.equal(game.fields.score, '31–24');
    assert.equal(game.fields.result, 'BYU');
    event.status.type = { state: 'in', name: 'STATUS_IN_PROGRESS' };
    assert.equal(normalize(event, 'cfp').fields.result, null);
    event.competitions[0].notes[0].headline = 'Other Bowl';
    assert.equal(normalize(event, 'cfp'), undefined);
    event.week = { number: 4 };
    assert.equal(normalize(event, 'nfl'), undefined);
    event.competitions[0].notes[0].headline = 'Super Bowl LXI';
    assert.equal(normalize(event, 'nfl').week, 'Super Bowl');
    event.competitions[0].competitors[0].team.shortDisplayName = 'TBD';
    assert.equal(normalize(event, 'nfl'), undefined);
});

test('pregame lines retain the home sign, including pick’em and missing lines', () => {
    const event = fixture();
    event.status.type = { state: 'pre', name: 'STATUS_SCHEDULED' };
    const line = () => normalize(event, 'cfp').fields.homeSpread;
    assert.equal(line(), null);
    const odds = { spread: 0 };
    event.competitions[0].odds = [odds];
    assert.equal(line(), 0);
    odds.spread = -4.5;
    assert.equal(line(), -4.5);
    odds.pointSpread = { home: { close: { line: '+1.5' } } };
    assert.equal(line(), 1.5);
    event.status.type = { state: 'in', name: 'STATUS_IN_PROGRESS' };
    assert.equal(line(), null);
});

test('one final per game, including after a correction and a missing pick', () => {
    const game = { result: 'BYU', picks: { Jack: 'Indiana', Matt: 'BYU' } };
    const weeks = { round: { Games: { a: game, b: { result: null, picks: {} } } } };
    const before = standings(weeks);
    assert.deepEqual(standings(weeks), before);
    assert.equal(before.users[0], 'Matt');
    game.result = 'Indiana';
    const after = standings(weeks);
    assert.equal(after.users[0], 'Jack');
    assert.equal(after.wins[0], 1);
    assert.deepEqual(after.losses, [0,1,1,1,1,1,1]);
});
