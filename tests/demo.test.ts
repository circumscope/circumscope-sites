import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveEvent,
  advanceTime,
  answerWonder,
} from '../packages/demo/src/model.ts';

test('unknown event links recover to the default with a notice', () => {
  const result = resolveEvent('missing');
  assert.equal(result.event.id, 'meteor');
  assert.match(result.notice, /not found/i);
  assert.equal(resolveEvent(null).notice, '');
});
test('playback clamps at the end and cannot go backwards', () => {
  assert.deepEqual(advanceTime(3500, 100, 20), { time: 3600, ended: true });
  assert.deepEqual(advanceTime(10, -2, 1), { time: 10, ended: false });
  assert.deepEqual(advanceTime(20, 2, 5), { time: 30, ended: false });
});
test('Wonder handles empty and unsupported questions honestly', () => {
  assert.match(answerWonder('', 'meteor'), /enter a question/i);
  assert.match(
    answerWonder('What is my bank balance?', 'meteor'),
    /scripted demo/i,
  );
  assert.match(answerWonder('What happened?', 'meteor'), /simulated meteor/i);
  assert.match(
    answerWonder('How certain are you?', 'unknown'),
    /cannot identify/i,
  );
});
