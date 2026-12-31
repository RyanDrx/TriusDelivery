import assert from 'node:assert/strict';
import { test } from 'node:test';
import { serviceFromQuery } from './contact-service.ts';

test('reads a known service from the query string', () => {
    assert.equal(serviceFromQuery('?service=stat'), 'stat');
    assert.equal(serviceFromQuery('?utm_source=x&service=equipment'), 'equipment');
});

test('maps the "routes" link value to the "scheduled" option', () => {
    assert.equal(serviceFromQuery('?service=routes'), 'scheduled');
});

test('ignores a missing, empty or unknown service', () => {
    assert.equal(serviceFromQuery(''), undefined);
    assert.equal(serviceFromQuery('?service='), undefined);
    assert.equal(serviceFromQuery('?service=%22%3E%3Cscript%3E'), undefined);
    assert.equal(serviceFromQuery('?service=STAT'), undefined);
});
