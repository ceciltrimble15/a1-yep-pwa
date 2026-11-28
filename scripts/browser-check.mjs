import assert from 'node:assert/strict';
import { LUNCH_LINE_COACH } from '../src/data/foundationResponseCoach.js';
import { FOUNDATION_GROW } from '../src/data/foundationGrowth.js';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { REFLECTION_PROMPTS } from '../src/data/exposureProcess.js';

// Run against `npm run build`, or set YEP_TEST_URL for an accessible hosted preview.
// No real participant information. Touch emulation is not physical-tablet acceptance.
const out = process.env.YEP_QA_OUTPUT || 'qa-output';
await mkdir(out, { recursive: true });
const server = process.env.YEP_TEST_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 5182, strictPort: true } });
const url = process.env.YEP_TEST_URL || 'http://127.0.0.1:5182';
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}),
  args: process.env.CHROMIUM_EXECUTABLE_PATH ? ['--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader'] : [],
});
const results = [];
const allViews = [
  { name: 'desktop', width: 1366, height: 900, touch: false },
  { name: 'phone', width: 390, height: 844, touch: true },
  { name: 'tablet-portrait', width: 768, height: 1024, touch: true },
  { name: 'tablet-landscape', width: 1024, height: 768, touch: true },
];
const modes = ['explorer', 'builder', 'leader', 'yaep'];
const views = allViews.filter(view => !process.env.YEP_TEST_VIEWS || process.env.YEP_TEST_VIEWS.split(',').includes(view.name));
const selectedModes = modes.filter(mode => !process.env.YEP_TEST_MODES || process.env.YEP_TEST_MODES.split(',').includes(mode));
const ages = ['7-10', '11-13', '14-17', '18-24'];
const session = async page => {
  // React persists draft updates in effects after painting the new step.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  return page.evaluate(() => JSON.parse(localStorage.getItem('yep_session_v1')));
};
async function check(page, condition, message) {
  await page.waitForFunction(condition, null, { timeout: 5000 });
  assert.ok(await page.evaluate(condition), message);
}
async function layout(page) {
  await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
  await page.waitForFunction(() => [...document.images].every(i => i.complete));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no page horizontal overflow');
  assert.equal(await page.locator('img').evaluateAll(images => images.filter(i => !i.complete || !i.naturalWidth).length), 0, 'image assets loaded');
}
async function start(page, mode, tap) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.getByRole('checkbox').check();
  await tap(page.getByRole('button', { name: new RegExp(`0${modes.indexOf(mode) + 1}\\s*AGES\\s*${ages[modes.indexOf(mode)]}`) }));
  await page.locator('#powerName').fill(`Demo ${mode}`);
  if (mode !== 'explorer') await tap(page.getByRole('button', { name: /Build & Sell/ }));
  await tap(page.getByRole('button', { name: mode === 'explorer' ? 'Start My YEP Introduction' : 'Enter The Process', exact: true }));
  await check(page, () => scrollY === 0, 'new screen starts at top');
}
async function scene(page, kind, mode, tap, details) {
  const region = page.getByRole('region', { name: kind === 'mirror' ? 'Illustrated Mirror Results learning journey' : 'Illustrated FINISHER mission path', exact: true });
  assert.equal(await region.getAttribute('data-lane'), mode);
  const buttons = region.getByRole('group', { name: 'Choose a step on the visual learning path' }).getByRole('button');
  assert.equal(await buttons.count(), 4);
  for (let index = 0; index < 4; index++) {
    const button = buttons.nth(index);
    await button.scrollIntoViewIfNeeded();
    const box = await button.boundingBox();
    assert.ok(box.width >= 44 && box.height >= 44, 'scene target at least 44x44 CSS pixels');
    await tap(button);
    await page.waitForFunction(({ kind, index }) => document.querySelector(`section[aria-label="${kind === 'mirror' ? 'Illustrated Mirror Results learning journey' : 'Illustrated FINISHER mission path'}"]`)?.dataset.activeStep === String(index), { kind, index });
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.equal(await region.locator('button[aria-pressed="true"]').count(), 1);
    assert.equal(await region.locator('svg[data-active-stage]').getAttribute('data-active-stage'), String(index));
    assert.equal(await region.locator('[data-scene-milestone][data-active="true"]').getAttribute('data-scene-milestone'), String(index));
    assert.equal((await region.getByRole('status').innerText()).trim(), details[index]);
  }
  // Native keyboard operation remains available alongside touch.
  await buttons.first().focus();
  await page.keyboard.press('Enter');
  assert.equal(await buttons.first().getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  assert.equal(await buttons.nth(1).getAttribute('aria-pressed'), 'true');
  await layout(page);
}
async function exercise(view, mode) {
    const context = await browser.newContext({ viewport: { width: view.width, height: view.height }, hasTouch: view.touch, isMobile: view.touch });
    let page = await context.newPage();
    page.setDefaultTimeout(12000);
    const errors = [], writes = [];
    const observe = page => {
      page.on('pageerror', error => errors.push(error.message));
      page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) writes.push(request.method() + ' ' + request.url()); });
    };
    observe(page);
    const tap = locator => view.touch ? locator.tap() : locator.click();
    async function captureCoach(name) {
      if (mode !== 'explorer' || view.name !== 'tablet-portrait') return;
      const guide = page.getByRole('region', { name: 'YEP lesson guide' });
      await guide.scrollIntoViewIfNeeded();
      await guide.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await page.screenshot({ path: `${out}/foundation-${name}.png`, animations: 'disabled' });
    }
    console.log(`Testing ${view.name}/${mode}`);
    await start(page, mode, tap);
    await layout(page);
    if (mode === 'explorer') {
      // The illustrated first lesson must communicate an actionable learning step,
      // rather than just render decorative animation or an inaccessible label.
      const intro = page.getByRole('region', { name: 'Interactive illustrated YEP first check-in' });
      const expected = [
        ['SEE', 'Look around. What do you notice?'],
        ['THINK', 'What catches your attention?'],
        ['TRY', 'Pick something you want to explore.'],
        ['GROW', 'Your first answer is just the beginning.'],
      ];
      for (const [index, [name, detail]] of expected.entries()) {
        const stageButton = intro.getByRole('button', { name: `Step ${index + 1} of 4: ${name}` });
        await tap(stageButton);
        assert.equal(await stageButton.getAttribute('aria-pressed'), 'true');
        const teachingCard = intro.locator('[data-lesson-stage]');
        assert.equal(await teachingCard.getAttribute('data-lesson-stage'), name, 'teaching card follows selected stage');
        assert.ok((await teachingCard.innerText()).includes(['See a messy table?', 'Maybe a box could hold', 'Try putting the things', 'Did the box help?'][index]), 'each stage has a concrete visual teaching example');
        assert.ok((await teachingCard.innerText()).includes(['Point to one thing', 'Pick one idea', 'See what happens', 'Tell what you learned'][index]), 'each stage tells learner what to do next');
        assert.equal(await intro.getByRole('progressbar', { name: 'Visual teaching steps' }).getAttribute('aria-valuenow'), String(index + 1));
        const rect = await stageButton.boundingBox();
        assert.ok(rect.width >= 44 && rect.height >= 44, 'Foundation stage touch target meets minimum size');
        assert.ok((await intro.getByRole('status').first().innerText()).includes(detail), 'visible illustrated step matches the selected lesson');
      }
      assert.equal(await intro.getByRole('button', { name: 'Hear lesson', exact: true }).count(), 1, 'learner controls narration');
      await tap(intro.getByRole('button', { name: 'Hear lesson', exact: true }));
      await page.waitForFunction(() => document.querySelector('[aria-label="Interactive illustrated YEP first check-in"]').dataset.speaking === 'true');
      await tap(intro.getByRole('button', { name: 'Stop lesson', exact: true }));
      await tap(page.getByRole('button', { name: 'Start My First Check-In', exact: true }));
      for (const option of ['Building things', 'I keep trying', 'Trying it', 'Help somebody']) {
        await tap(page.getByRole('button', { name: new RegExp(option) }));
        await check(page, () => document.activeElement?.tagName === 'H2' && document.activeElement.getBoundingClientRect().top >= 0, 'new step guide visible and focused');
      }
      await tap(page.getByRole('button', { name: 'Start My First Daily Quest', exact: true }));
    } else await tap(page.getByRole('button', { name: 'Daily Quest', exact: true }));
    if (mode === 'explorer') {
      const guide = page.getByRole('region', { name: 'YEP lesson guide' });
      await captureCoach('daily-quest');
      await tap(guide.getByRole('button', { name: 'Hear lesson', exact: true }));
      await guide.locator('[data-speaking="true"]').waitFor();
      await page.waitForFunction(() => {
        const avatar = document.querySelector('[aria-label="YEP lesson guide"] [data-mouth]');
        return avatar && avatar.dataset.mouth !== 'closed';
      }, null, { polling: 'raf' });
      await tap(guide.getByRole('button', { name: 'Stop lesson', exact: true }));
      assert.equal(await guide.locator('[data-mouth]').getAttribute('data-mouth'), 'closed');
      await tap(guide.getByRole('button', { name: 'Replay', exact: true }));
      await guide.locator('[data-speaking="true"]').waitFor();
      await tap(guide.getByRole('button', { name: 'Stop lesson', exact: true }));
    }
    await tap(page.getByRole('button', { name: 'Show me', exact: true }));
    assert.equal(await page.locator('[aria-label="Guide example"]').count(), 1);
    await tap(page.getByRole('button', { name: 'Hide example', exact: true }));
    if (mode === 'explorer') {
      const cafeteria = page.getByRole('img', { name: /^Seven students/ });
      assert.equal(await cafeteria.evaluate((img) => img.decode().then(() => img.naturalWidth)), 1200);
      await tap(page.getByRole('button', { name: /^Problem 1:/ }));
    }
    else await tap(page.locator('[aria-label="Choose the problem you notice"] button').first());
    await check(page, () => document.activeElement?.tagName === 'H2' && document.activeElement.getBoundingClientRect().top >= 0, 'next guide visible');
    const draft = (await session(page)).pilotProgress.dailyQuestDraft;
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.deepEqual((await session(page)).pilotProgress.dailyQuestDraft, draft, 'unfinished problem survives refresh');
    if (mode === 'explorer') {
      await tap(page.getByRole('button', { name: 'Program Home', exact: true }));
      await page.reload({ waitUntil: 'domcontentloaded' });
      await tap(page.getByRole('button', { name: 'Daily Quest', exact: true }));
      assert.deepEqual((await session(page)).pilotProgress.dailyQuestDraft, draft);
    }
    await tap(page.getByRole('button', { name: mode === 'explorer' ? 'Both students and workers' : 'Both', exact: true }));
    await tap(page.locator('[aria-label="Choose a change to try"] button').first());
    if (mode === 'explorer') {
      const coach = LUNCH_LINE_COACH[0];
      const weakIndex = coach.correctIndex === 0 ? 1 : 0;
      await tap(page.getByRole('button', { name: coach.choices[weakIndex], exact: true }));
      assert.equal((await session(page)).pilotProgress.dailyQuestDraft.coachPassed, false, 'incorrect reasoning cannot complete quest');
      assert.ok((await page.getByRole('status').filter({ hasText: 'HERE IS A CLUE' }).count()) > 0, 'specific hint becomes visible');
      await page.reload({ waitUntil: 'domcontentloaded' });
      assert.equal((await session(page)).pilotProgress.dailyQuestDraft.coachAttempts, 1, 'coaching attempts survive reload');
      await tap(page.getByRole('button', { name: coach.choices[coach.correctIndex], exact: true }));
      const comparison = page.getByRole('region', { name: 'Run the lunch lines' });
      await tap(comparison.getByRole('button', { name: 'Start Round 1' }));
      assert.equal(await comparison.getByText('1 served · 5 waiting').count(), 1);
      assert.equal(await comparison.getByText('2 served · 4 waiting').count(), 1);
      for (let round = 2; round <= 6; round++) {
        await tap(comparison.getByRole('button', { name: 'Next Round' }));
      }
      assert.equal(await comparison.getByText('6 served · 0 waiting').count(), 2);
      assert.ok(await comparison.getByRole('button', { name: 'Next Round' }).isDisabled());
      await tap(comparison.getByRole('button', { name: 'Start Over' }));
      assert.equal(await comparison.getByText('0 served · 6 waiting').count(), 2);
      await tap(page.getByRole('button', { name: 'Grow My Thinking', exact: true }));
      const weakGrowth = FOUNDATION_GROW.correctIndex === 0 ? 1 : 0;
      await tap(page.getByRole('button', { name: FOUNDATION_GROW.choices[weakGrowth], exact: true }));
      assert.equal((await session(page)).pilotProgress.dailyQuestDraft.growthPassed, false, 'weak transfer is not successful');
      await page.reload({ waitUntil: 'domcontentloaded' });
      assert.equal((await session(page)).pilotProgress.dailyQuestDraft.growthAttempts, 1, 'growth attempt survives reload');
      await tap(page.getByRole('button', { name: FOUNDATION_GROW.choices[FOUNDATION_GROW.correctIndex], exact: true }));
      await tap(page.getByRole('button', { name: 'Reflect on My Growth', exact: true }));
      await page.locator('#foundation-growth-reflection').fill('I can ask for permission, try a small change, and compare what happened.');
      assert.equal(await page.getByRole('button', { name: 'Finish My First Quest', exact: true }).isEnabled(), true);
      await page.reload({ waitUntil: 'domcontentloaded' });
      const restored = await session(page);
      assert.equal(restored.screen, 'dailyQuest', 'reopened screen after saving the reflection draft');
      assert.equal(restored.pilotProgress.dailyQuestDraft?.guideStep, 6, 'reopened reflection step');
      assert.ok((await page.locator('#foundation-growth-reflection').inputValue()).includes('compare what happened'), 'reflection survives reload');
      await tap(page.getByRole('button', { name: 'Finish My First Quest', exact: true }));
      const growthSaved = (await session(page)).pilotProgress;
      assert.equal(growthSaved.dailyQuestCoachedResponse.attempts, 2, 'reviewed coaching attempts saved as practice');
      assert.equal(growthSaved.dailyQuestGrowthProof.transferPassed, true, 'new scenario saved');
      assert.equal(growthSaved.dailyQuestGrowthProof.reflectionStatus, 'awaiting-facilitator-review');
      assert.equal(growthSaved.dailyQuestGrowthProof.mastery, 'not-verified');
      await tap(page.getByText('Try a Real Test', { exact: true }));
      const sorting = page.getByRole('region', { name: 'Try it for real' });
      await sorting.getByLabel('Before grouping (seconds)').fill('12');
      await sorting.getByLabel('After grouping (seconds)').fill('7');
      await sorting.getByLabel('What did you notice?').fill('I found the markers faster when they were together.');
      await tap(sorting.getByRole('button', { name: 'Save My Test Results' }));
      assert.deepEqual((await session(page)).pilotProgress.foundationSortingTest, {
        before: 12, after: 7, reflection: 'I found the markers faster when they were together.', observation: '',
      });
      assert.equal((await session(page)).currentMission, null, 'recording a test leaves the learner’s mission selection alone');
    }
    else {
      await tap(page.getByRole('button', { name: 'Review My Choices', exact: true }));
      await tap(page.getByRole('button', { name: 'Finish & Save', exact: true }));
    }
    let saved = await session(page);
    assert.equal(saved.pilotProgress.dailyQuestComplete, true);
    assert.equal(saved.pilotProgress.dailyQuestEvidenceType, 'choices');
    assert.equal(saved.pilotProgress.dailyQuestText, '');
    assert.equal(saved.mirrorResult, null);
    assert.equal(saved.missionComplete, false);
    if (mode !== 'yaep') assert.equal(await page.getByRole('button', { name: 'Talk To YEP', exact: true }).count(), 0);
    const proof = saved.pilotProgress.dailyQuestChoiceProof;
    await tap(page.getByRole('button', { name: 'Program Home', exact: true }));
    await check(page, () => scrollY === 0, 'home reentry resets scroll');
    assert.equal(await page.locator('[aria-label="The four YEP learning lanes"] > button').count(), 4);
    await layout(page);
    if (mode === 'explorer') await page.screenshot({ path: `${out}/${view.name}-home.png`, fullPage: true, animations: 'disabled', timeout: 30000 });
    await tap(page.getByRole('button', { name: 'Daily Quest', exact: true }));
    assert.deepEqual((await session(page)).pilotProgress.dailyQuestChoiceProof, proof);
    // Close and reopen a tab on the same origin, retaining device-local storage.
    await page.close(); page = await context.newPage(); observe(page); page.setDefaultTimeout(12000);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    assert.deepEqual((await session(page)).pilotProgress.dailyQuestChoiceProof, proof, 'saved proof survives tab reentry');
    if (mode === 'explorer') await page.screenshot({ path: `${out}/${view.name}-saved-quest.png`, fullPage: true, animations: 'disabled', timeout: 30000 });
    await tap(page.getByRole('button', { name: 'S.T.E.M.Sin', exact: true }).first());
    await captureCoach('stem');
    if (mode === 'explorer') await tap(page.getByRole('button', { name: 'Try Sorting Tray', exact: true }));
    else await tap(page.locator('[aria-label="Choose a tool to test"] button').first());
    await tap(page.locator('#stem-prediction button').first());
    await tap(page.getByRole('button', { name: 'Show What Changes', exact: true }));
    assert.equal((await session(page)).pilotProgress.stemSinComplete, false);
    await tap(page.getByRole('button', { name: 'Explain What Happened', exact: true }));
    await tap(page.getByRole('button', { name: 'Compare before and after', exact: true }));
    await tap(page.getByRole('button', { name: 'Save S.T.E.M.Sin Proof', exact: true }).first());
    saved = await session(page);
    assert.equal(saved.pilotProgress.stemSinComplete, true);
    assert.equal(saved.pilotProgress.stemSinEvidenceType, 'choices');
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal((await session(page)).pilotProgress.stemSinChoiceProof.nextTest, 'Compare before and after');
    await layout(page);
    await tap(page.getByRole('button', { name: 'Mirror Results', exact: true }));
    await tap(page.getByRole('button', { name: mode === 'explorer' ? 'Start My Mirror' : mode === 'yaep' ? 'Begin Assessment' : 'Take The Mirror', exact: true }));
    await captureCoach('mirror');
    for (let i = 0; i < REFLECTION_PROMPTS.length; i++) {
      await tap(page.getByRole('button', { name: REFLECTION_PROMPTS[i].options[0], exact: true }));
      await tap(page.getByRole('button', { name: i === REFLECTION_PROMPTS.length - 1 ? 'Save My Check-In' : 'Next Question', exact: true }));
    }
    const mirror = (await session(page)).mirrorResult;
    const mirrorDetails = REFLECTION_PROMPTS.map(p => p.options[0]);
    await scene(page, 'mirror', mode, tap, mirrorDetails);
    await page.screenshot({ path: `${out}/${view.name}-${mode}-mirror.png`, fullPage: true, animations: 'disabled' });
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.deepEqual((await session(page)).mirrorResult, mirror, 'Mirror survives refresh');
    await tap(page.getByRole('button', { name: 'Reflect Again', exact: true }));
    await tap(page.getByRole('button', { name: 'View Saved Mirror Results', exact: true }));
    assert.deepEqual((await session(page)).mirrorResult, mirror, 'saved-result recovery');
    assert.equal((await session(page)).currentMission, null, 'check-in does not assign a mission');
    await tap(page.getByRole('button', { name: 'Choose My FINISHER Action', exact: true }));
    assert.equal(await page.getByRole('button', { name: 'Choose This Mission', exact: true }).count(), 4);
    await tap(page.getByRole('button', { name: 'Choose This Mission', exact: true }).first());
    await captureCoach('finisher');
    const mission = (await session(page)).currentMission;
    assert.equal(mission.mode, mode);
    await scene(page, 'finisher', mode, tap, [mission.objective, ...mission.steps]);
    await page.screenshot({ path: `${out}/${view.name}-${mode}-finisher.png`, fullPage: true, animations: 'disabled' });
    await tap(page.locator('#exposure-mission-steps button').first());
    await session(page);
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await page.locator('#exposure-mission-steps button').first().getAttribute('aria-pressed'), 'true');
    await tap(page.getByRole('button', { name: 'Program Home', exact: true }));
    await tap(page.getByRole('button', { name: 'FINISHER Mission', exact: true }));
    assert.equal((await session(page)).currentMission.id, mission.id, 'chosen mission survives home/lesson reopening');
    // Undo the saved first step, then exercise the full checklist below.
    await tap(page.locator('#exposure-mission-steps button').first());
    assert.equal(await page.getByRole('button', { name: 'Finish My Mission', exact: true }).isEnabled(), false);
    for (const button of await page.locator('#exposure-mission-steps button').all()) await tap(button);
    await tap(page.getByRole('button', { name: 'Finish My Mission', exact: true }));
    assert.equal((await session(page)).missionComplete, true);
    assert.equal((await session(page)).reflectionSubmitted, false, 'checklist never invents a submitted reflection');
    if (mode === 'explorer') {
      const words = 'I can show my idea and ask how to test it.';
      await page.getByRole('textbox').fill(words);
      await tap(page.getByRole('button', { name: 'Submit Reflection', exact: true }));
      const earned = await session(page);
      await tap(page.getByRole('button', { name: 'FINISHER Mission', exact: true }));
      await tap(page.getByRole('button', { name: 'Continue to Reflection', exact: true }));
      assert.equal(await page.getByRole('textbox').inputValue(), words);
      await tap(page.getByRole('button', { name: 'Submit Reflection', exact: true }));
      assert.deepEqual(await session(page), earned, 'replaying a finished mission preserves every saved field');
      await tap(page.getByRole('button', { name: 'Program Home', exact: true }));
      await tap(page.getByText('Facilitator tools · this tablet only', { exact: true }));
      await tap(page.getByRole('button', { name: /Admin Review/ }));
      assert.ok((await page.locator('main').innerText()).includes(words));
      assert.ok((await page.locator('main').innerText()).includes(mirrorDetails[2]));
      await tap(page.getByRole('button', { name: 'Daily Quest', exact: true }));
      await tap(page.getByRole('button', { name: 'Review My Response', exact: true }));
      assert.equal(await page.locator('#foundation-growth-reflection').inputValue(), earned.pilotProgress.dailyQuestGrowthProof.reflection);
      await tap(page.getByRole('button', { name: 'Update My Proof', exact: true }));
      assert.deepEqual((await session(page)).pilotProgress, earned.pilotProgress);
      await tap(page.getByRole('button', { name: 'Program Home', exact: true }));
      await tap(page.getByText('Facilitator tools · this tablet only', { exact: true }));
      await tap(page.getByRole('button', { name: /Admin Review/ }));
      const review = page.getByRole('region', { name: 'FINISHER hands-on test' });
      assert.match(await review.innerText(), /5 seconds less/);
      await review.getByLabel('How did the learner explain the result?').selectOption('Explained after a clue');
      await tap(review.getByRole('button', { name: 'Save Facilitator Observation' }));
      await page.reload({ waitUntil: 'domcontentloaded' });
      assert.match(await review.getByRole('status').innerText(), /Saved observation: Explained after a clue/);
      await tap(page.getByRole('button', { name: 'Daily Quest', exact: true }));
      await tap(page.getByText('Try a Real Test', { exact: true }));
      const sorting = page.getByRole('region', { name: 'Try it for real' });
      assert.equal(await sorting.getByLabel('After grouping (seconds)').inputValue(), '7');
      await sorting.getByLabel('After grouping (seconds)').fill('12');
      await tap(sorting.getByRole('button', { name: 'Save My Test Results' }));
      assert.equal((await session(page)).pilotProgress.foundationSortingTest.observation, '', 'updated measurements require a new observation');
      assert.match(await sorting.innerText(), /Both tries took the same time/);
    }
    await layout(page);
    assert.deepEqual(errors, [], 'no uncaught page errors');
    assert.deepEqual(writes, [], 'no remote submission requests');
    results.push({ view: view.name, viewport: `${view.width}x${view.height}`, mode, touchEmulated: view.touch, status: 'PASS', checks: ['age pathway', 'illustrations', 'Show me', 'guided entry', 'draft refresh', 'choice-only save', 'home/lesson reentry', 'tab reopen', 'STEM prediction/reveal/save', 'Mirror check-in', 'four Mirror and FINISHER scene stages', '44px scene targets', 'keyboard scene controls', 'SVG stage sync', 'saved-result recovery', 'mission partial refresh/reopen', 'age-appropriate chosen mission', 'checklist guard', 'no invented reflection', 'no remote writes', 'no horizontal overflow', 'no broken images', 'no uncaught page errors'] });
    console.log(`PASS ${view.name}/${mode}`);
    await context.close();
}
try {
  // Serial input avoids interference between emulated touch gestures.
  for (const mode of selectedModes) for (const view of views) await exercise(view, mode);
} catch (error) {
  results.push({ status: 'FAIL', error: error.stack });
  throw error;
} finally {
  await writeFile(`${out}/browser-results.json`, JSON.stringify({ testedAt: new Date().toISOString(), url, engine: await browser.version(), physicalTabletTests: 'NOT RUN', results }, null, 2));
  await browser.close();
  server?.httpServer.close();
}
