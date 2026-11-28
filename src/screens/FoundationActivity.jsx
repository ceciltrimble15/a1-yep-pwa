import { useState } from 'react';
import { CircleCheck, RotateCcw, Utensils } from 'lucide-react';
import sortingArt from '../assets/foundation-sorting.webp';
import { SORTING_OBSERVATIONS } from '../data/foundationActivity';
import { useYEP } from '../context/YEPContext';
import ui from '../styles/ui.module.css';
import styles from './FoundationActivity.module.css';

const GROUP_SIZE = 6;

export function LunchLineComparison() {
  const [round, setRound] = useState(0);

  return <section className={styles.activity} aria-labelledby="lunch-comparison">
    <h3 id="lunch-comparison">Run the lunch lines</h3>
    <p>Six students start in each setup. Each serving spot helps one student per round. Which setup will finish first?</p>
    <div className={styles.comparison}>
      {[1, 2].map((spots) => {
        const served = Math.min(GROUP_SIZE, spots * round);
        return <div className={styles.setup} key={spots}>
          <h4>{spots === 1 ? 'One serving spot' : 'Two serving spots'}</h4>
          <div className={styles.students} aria-hidden="true">
            {Array.from({ length: GROUP_SIZE }, (_, index) => {
              const servedStudent = index < served;
              const Icon = servedStudent ? CircleCheck : Utensils;
              return <span key={index} data-served={servedStudent}><Icon size={20} /></span>;
            })}
          </div>
          <p aria-live="polite">{served} served · {GROUP_SIZE - served} waiting</p>
        </div>;
      })}
    </div>
    <div className={styles.controls}>
      <button type="button" className={ui.btnPrimary} disabled={round === GROUP_SIZE} onClick={() => setRound((current) => current + 1)}>
        {round ? 'Next Round' : 'Start Round 1'}
      </button>
      {round > 0 && <button type="button" className={ui.btnGhost} onClick={() => setRound(0)}><RotateCcw size={17} /> Start Over</button>}
      <span role="status">Round {round} of {GROUP_SIZE}</span>
    </div>
    {round >= 3 && <p className={styles.result} role="status">
      {round === GROUP_SIZE
        ? 'One serving spot took 6 rounds. Two spots took 3. What did we keep the same?'
        : 'Two serving spots finished in 3 rounds. How many more rounds will the other setup need?'}
    </p>}
  </section>;
}

function comparisonResult(before, after) {
  const change = before - after;
  if (change === 0) return 'Both tries took the same time.';
  const amount = Math.abs(change);
  return `The grouped setup took ${amount} ${amount === 1 ? 'second' : 'seconds'} ${change > 0 ? 'less' : 'more'}.`;
}

export function FoundationSortingTest() {
  const { pilotProgress, saveFoundationSortingTest } = useYEP();
  const saved = pilotProgress.foundationSortingTest;
  const [before, setBefore] = useState(saved?.before ?? '');
  const [after, setAfter] = useState(saved?.after ?? '');
  const [reflection, setReflection] = useState(saved?.reflection ?? '');
  const [notice, setNotice] = useState('');
  const unchanged = saved && Number(before) === saved.before && Number(after) === saved.after && reflection.trim() === saved.reflection;

  function submit(event) {
    event.preventDefault();
    if (saveFoundationSortingTest(Number(before), Number(after), reflection)) {
      setNotice('Test results saved on this tablet.');
    }
  }

  return <section className={styles.activity} aria-labelledby="sorting-test">
    <h2 id="sorting-test">Try it for real</h2>
    <p>Work with your facilitator. Use six small objects in two groups, like three markers and three sticky notes, and a stopwatch.</p>
    <img className={styles.sortingArt} src={sortingArt} width={900} height={600}
      alt="Three colored markers and three sticky-note pads mixed on a table." />
    <ol>
      <li>Mix the six objects. Have the facilitator time how long it takes you to pick out the three markers.</li>
      <li>Put all six objects back and group them by type. Time the same person picking out the same three markers again.</li>
      <li>Compare the times. Tell your facilitator what changed and what you’d test next.</li>
    </ol>
    <p>For another round, try the grouped setup first. Does the result change when you switch the order?</p>
    <form onSubmit={submit} onChange={() => setNotice('')}>
      <div className={styles.comparison}>
        <label>Before grouping (seconds)
          <input type="number" min="1" max="999" step="1" required value={before} onChange={(event) => setBefore(event.target.value)} />
        </label>
        <label>After grouping (seconds)
          <input type="number" min="1" max="999" step="1" required value={after} onChange={(event) => setAfter(event.target.value)} />
        </label>
      </div>
      <label>What did you notice?
        <textarea required maxLength={300} rows={2} value={reflection} onChange={(event) => setReflection(event.target.value)} />
      </label>
      <button type="submit" className={ui.btnPrimary} disabled={!reflection.trim() || !!unchanged}>Save My Test Results</button>
      <p role="status">{notice || (unchanged ? 'Saved on this tablet.' : '')}</p>
    </form>
    {saved && <p className={styles.result}>{comparisonResult(saved.before, saved.after)}</p>}
  </section>;
}

export function FoundationSortingReview() {
  const { pilotProgress, reviewFoundationSortingTest } = useYEP();
  const saved = pilotProgress.foundationSortingTest;
  const [observation, setObservation] = useState(saved?.observation ?? '');

  return <section className={styles.activity} aria-labelledby="sorting-review">
    <h3 id="sorting-review">FINISHER hands-on test</h3>
    {saved ? <>
      <p>Before grouping: {saved.before} seconds. After grouping: {saved.after} seconds. {comparisonResult(saved.before, saved.after)}</p>
      <p><strong>Learner reflection:</strong> {saved.reflection}</p>
      <form onSubmit={(event) => {
        event.preventDefault();
        if (SORTING_OBSERVATIONS.includes(observation)) reviewFoundationSortingTest(observation);
      }}>
        <label>How did the learner explain the result?
          <select required value={observation} onChange={(event) => setObservation(event.target.value)}>
            <option value="">Choose what you observed</option>
            {SORTING_OBSERVATIONS.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <button type="submit" className={ui.btnPrimary} disabled={!observation || observation === saved.observation}>Save Facilitator Observation</button>
        <p role="status">{saved.observation ? `Saved observation: ${saved.observation}.` : 'Waiting for facilitator observation.'}</p>
      </form>
    </> : <p>Test results appear here after the learner saves their two times and reflection.</p>}
  </section>;
}
