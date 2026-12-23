// Checks the corrected sodium calculator: add 2.4 mmol/L to the measured sodium for every
// 5.5 mmol/L of glucose above 5.5 mmol/L (Hillier et al, Am J Med 1999;106:399-403: 2.4 mmol/L
// per 100 mg/dL of glucose).
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { openPage, closeBrowser, set, text } from './helpers.mjs';

after(closeBrowser);

async function corrected(na, glucose) {
    const p = await openPage();
    await set(p, '#measuredNa', na);
    await set(p, '#glucose', glucose);
    await p.click('#calculateNa');
    return text(p, '#correctedNaResult');
}

test('loads with no script errors', async () => {
    const p = await openPage();
    assert.deepEqual(p.errors, []);
});

test('glucose 33 mmol/L adds 12 mmol/L (5 lots of 5.5 above 5.5)', async () => {
    assert.equal(await corrected(125, 33), 'Corrected Sodium: 137.0 mmol/L');
});

test('a part step is added in proportion', async () => {
    assert.equal(await corrected(130, 16.5), 'Corrected Sodium: 134.8 mmol/L'); // +4.8
});

test('no correction at or below 5.5 mmol/L', async () => {
    assert.equal(await corrected(128, 5.5), 'Corrected Sodium: 128.0 mmol/L');
    assert.equal(await corrected(128, 4), 'Corrected Sodium: 128.0 mmol/L');
});

test('missing numbers are refused', async () => {
    assert.equal(await corrected(128, ''), 'Please enter valid numbers.');
});
