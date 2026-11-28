import { useLayoutEffect, useState } from 'react';
import { Clock3, UsersRound, Eye, Lightbulb, ChevronRight, CheckCircle2, BookOpenCheck } from 'lucide-react';
import { useYEP } from '../context/YEPContext';
import { FOUNDATION_QUEST, FOUNDATION_QUEST_ID, FOUNDATION_SCENARIO, FOUNDATION_PEOPLE, FOUNDATION_QUEST_IDEAS } from '../data/foundationQuest';
import { proofDescription } from '../data/proofEvidence';
import { LUNCH_LINE_COACH, coachLunchLine } from '../data/foundationResponseCoach';
import { FOUNDATION_GROW, assessGrowthChoice, reviewGrowthReflection } from '../data/foundationGrowth';
import lunchLineArt from '../assets/foundation-lunch-line.webp';
import { FoundationSortingTest, LunchLineComparison } from './FoundationActivity';
import Shell from '../components/Shell';
import YEPGuide from '../components/YEPGuide';
import { foundationTeacherStep } from '../data/foundationTeacher';
import VoiceCapture from '../components/VoiceCapture';
import styles from './PilotScreens.module.css';
import ui from '../styles/ui.module.css';

function FoundationQuestScene({ selectedIndex, onSelect }) {
  const scenario = { items: FOUNDATION_SCENARIO.items.map((item, index) => ({ ...item, icon: [Clock3, UsersRound, Eye][index] })) };
  return (
    <section className={styles.foundationQuestScene} aria-label="A Better Lunch Line visual problem scene">
      <div className={styles.foundationQuestSceneHead}>
        <span>SEE IT</span>
        <h2>Look at the lunch line.</h2>
        <p>Tap one thing that catches your attention.</p>
      </div>

      <div className={styles.foundationLunchQuestArt}>
        <img src={lunchLineArt} width={1200} height={800}
          alt="Seven students holding trays wait in a row for one cafeteria worker. The floor has no signs showing where to queue." />

        <div className={styles.foundationQuestHotspots} aria-label="Tap a highlighted part of the scene">
          {FOUNDATION_SCENARIO.items.map((item, index) => (
            <button
              type="button"
              key={item.label}
              data-index={index}
              data-selected={selectedIndex === index ? 'true' : 'false'}
              aria-label={`Problem ${index + 1}: ${item.label}. ${item.detail}`}
              onClick={() => onSelect(index)}
            >
              <span>{index + 1}</span>
              <strong>{item.label}</strong>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.foundationQuestNoticeChoices} aria-label="Choose the problem you notice">
        {scenario.items.map(({ icon: Icon, label, detail }, index) => (
          <button
            type="button"
            key={label}
            className={selectedIndex === index ? styles.foundationQuestNoticeSelected : undefined}
            onClick={() => onSelect(index)}
            aria-pressed={selectedIndex === index}
          >
            <span>{index + 1}</span>
            <Icon size={22} aria-hidden="true" />
            <div><strong>{label}</strong><small>{detail}</small></div>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function FoundationDailyQuest() {
  const { pilotProgress, completeDailyQuest, saveLessonDraft, navigate } = useYEP();
  const proof = pilotProgress.dailyQuestChoiceProof;
  const draft = pilotProgress.dailyQuestDraft?.questId === FOUNDATION_QUEST_ID ? pilotProgress.dailyQuestDraft : null;
  const savedIndex = FOUNDATION_SCENARIO.items.findIndex((item) => item.label === proof?.problem);
  const [selectedProblem, setSelectedProblem] = useState(draft?.selectedProblem ?? (savedIndex >= 0 ? savedIndex : null));
  const [who, setWho] = useState(draft?.who ?? proof?.who ?? '');
  const [idea, setIdea] = useState(draft?.tryChoice ?? proof?.action ?? '');
  const [text, setText] = useState(draft?.text ?? pilotProgress.dailyQuestText);
  const complete = pilotProgress.dailyQuestComplete;
  const [step, setStep] = useState(draft?.guideStep ? Math.min(draft.guideStep, 6) : complete ? 7 : 1);
  const [coachChoice, setCoachChoice] = useState(draft?.coachChoice ?? pilotProgress.dailyQuestCoachedResponse?.lastChoice ?? null);
  const [coachAttempts, setCoachAttempts] = useState(draft?.coachAttempts ?? pilotProgress.dailyQuestCoachedResponse?.attempts ?? 0);
  const [coachPassed, setCoachPassed] = useState(draft?.coachPassed ?? !!pilotProgress.dailyQuestCoachedResponse?.reviewed);
  const [coachFeedback, setCoachFeedback] = useState(draft?.coachFeedback || '');
  const [growthChoice, setGrowthChoice] = useState(draft?.growthChoice ?? pilotProgress.dailyQuestGrowthProof?.lastChoice ?? null);
  const [growthAttempts, setGrowthAttempts] = useState(draft?.growthAttempts ?? pilotProgress.dailyQuestGrowthProof?.attempts ?? 0);
  const [growthPassed, setGrowthPassed] = useState(draft?.growthPassed ?? !!pilotProgress.dailyQuestGrowthProof?.transferPassed);
  const [growthFeedback, setGrowthFeedback] = useState(draft?.growthFeedback || '');
  const [growthReflection, setGrowthReflection] = useState(draft?.growthReflection || pilotProgress.dailyQuestGrowthProof?.reflection || '');
  const reflectionReview = reviewGrowthReflection(growthReflection);
  const selected = FOUNDATION_SCENARIO.items[selectedProblem] || null;
  const ideas = selected ? FOUNDATION_QUEST_IDEAS[selectedProblem] : [];
  const canSave = !!(selected && who && idea && coachPassed && growthPassed && reflectionReview.provided);
  const hasChanges = text !== pilotProgress.dailyQuestText || selected?.label !== proof?.problem || who !== (proof?.who || '') || idea !== (proof?.action || '') || growthReflection !== (pilotProgress.dailyQuestGrowthProof?.reflection || '');

  useLayoutEffect(() => {
    if (!complete || hasChanges) saveLessonDraft('dailyQuest', { questId: FOUNDATION_QUEST_ID, text, selectedProblem, who, tryChoice: idea, guideStep: step, coachChoice, coachAttempts, coachPassed, coachFeedback, growthChoice, growthAttempts, growthPassed, growthFeedback, growthReflection });
    else if (pilotProgress.dailyQuestDraft) saveLessonDraft('dailyQuest', null);
  }, [text, selectedProblem, who, idea, step, complete, hasChanges, coachChoice, coachAttempts, coachPassed, coachFeedback, growthChoice, growthAttempts, growthPassed, growthFeedback, growthReflection]);

  function resetCoach() { setCoachChoice(null); setCoachAttempts(0); setCoachPassed(false); setCoachFeedback(''); resetGrowth(); }
  function resetGrowth() { setGrowthChoice(null); setGrowthAttempts(0); setGrowthPassed(false); setGrowthFeedback(''); setGrowthReflection(''); }
  function chooseProblem(index) { setSelectedProblem(index); setWho(''); setIdea(''); resetCoach(); setStep(2); }
  function chooseWho(value) { setWho(value); resetCoach(); setStep(3); }
  function chooseIdea(value) { setIdea(value); resetCoach(); setStep(4); }
  function useOwnIdea() { if (text.trim()) { setIdea('Own written idea'); resetCoach(); setStep(4); } }
  function respondToCoach(choiceIndex) {
    if (coachPassed) return;
    const nextAttempts = coachAttempts + 1;
    const feedback = coachLunchLine(selectedProblem, choiceIndex, nextAttempts);
    if (!feedback) return;
    setCoachChoice(choiceIndex);
    setCoachAttempts(nextAttempts);
    setCoachPassed(feedback.passed);
    setCoachFeedback(feedback.message);
  }
  function respondToGrowth(index) {
    if (growthPassed) return;
    const nextAttempts = growthAttempts + 1;
    const feedback = assessGrowthChoice(index, nextAttempts);
    if (!feedback) return;
    setGrowthChoice(index);
    setGrowthAttempts(nextAttempts);
    setGrowthPassed(feedback.passed);
    setGrowthFeedback(feedback.feedback);
  }
  function save() {
    if (!canSave) return;
    const growthProof = { kind: 'foundation-growth-transfer-v1', scenario: 'art-supplies', attempts: growthAttempts, lastChoice: growthChoice, transferPassed: growthPassed, reflection: growthReflection.trim(), reflectionStatus: 'awaiting-facilitator-review', mastery: 'not-verified' };
    if (completeDailyQuest(text, { problem: selected.label, who, action: idea }, FOUNDATION_QUEST_ID, {
      kind: 'foundation-guided-response-v1', scenario: selectedProblem, attempts: coachAttempts,
      lastChoice: coachChoice, reviewed: true, status: 'practice-response-only'
    }, growthProof)) { setText(text.trim()); setStep(7); }
  }

  const prompts = {
    1: 'Look at the lunch line. Tap one thing that catches your attention. A useful idea starts with noticing a real need.',
    2: `You noticed: ${selected?.label || 'a problem'}. Who feels this problem?`,
    3: 'Choose one move you would try. You can write your own idea instead. There is more than one useful answer.',
    4: 'Let us test your thinking. Choose how to find out whether your idea would help. If it needs work, I will give you a hint.',
    5: 'Now take your thinking somewhere new. Look at the art-table problem, then choose a safe test.',
    6: 'Explain what you learned in your own words. Then review your plan and save the practice.',
    7: 'Your practice and reflection are saved on this tablet. A facilitator can review your thinking before you try a real-world skill.',
  };
  const narration = step === 1 ? FOUNDATION_SCENARIO.items.map((item, i) => `Picture ${i + 1}: ${item.label}. ${item.detail}`).join(' ')
    : step === 2 ? `Choose: ${FOUNDATION_PEOPLE.join('. ')}.`
      : step === 3 ? `You can try: ${ideas.join('. ')}. Your own words are optional.`
        : step === 4 ? (LUNCH_LINE_COACH[selectedProblem]?.question || 'Choose how to test your idea.')
      : step === 5 ? FOUNDATION_GROW.scenario
      : step === 6 ? FOUNDATION_GROW.reflectionPrompt
        : proofDescription(pilotProgress, 'dailyQuest');

  return <Shell showAudio={false}>
    <section className={styles.foundationQuestStage}>
      <header className={styles.foundationQuestHeader}>
        <div><span>YOUR FIRST DAILY QUEST</span><h1>{FOUNDATION_QUEST.title}</h1><p>See it. Notice it. Choose a move. Finish.</p></div>
        <div className={styles.foundationQuestMiniFlow} aria-label="First Daily Quest progress">
          {['SEE', 'THINK', 'PLAN', 'TRY', 'GROW', 'REFLECT'].map((label, index) => <span key={label} data-state={step > index + 1 ? 'done' : step === index + 1 ? 'active' : 'next'}><b>{index + 1}</b>{label}</span>)}
        </div>
      </header>
      <YEPGuide teacher={step === 5 && growthFeedback ? {
        ...foundationTeacherStep('dailyQuest', step), speech: growthFeedback,
        question: growthPassed ? 'Explain what you learned next.' : 'Try again. How could you safely check the result?'
      } : step === 4 && coachFeedback ? {
        ...foundationTeacherStep('dailyQuest', step),
        speech: coachFeedback,
        question: coachPassed ? 'Review your practice response, then continue.' : 'Try another choice. What can we compare before and after?'
      } : foundationTeacherStep('dailyQuest', step)} title={step === 7 ? 'Your growth practice is saved' : ['See the lunch line', 'Think about people', 'Choose a move', 'Try your thinking', 'Grow in a new situation', 'Reflect and review'][step - 1]}
        prompt={prompts[step]} step={step === 7 ? 'SAVED' : `${step} OF 6`} narration={narration}
        example={selected ? `One possible move is: ${ideas[0]}. Discuss it with a facilitator and ask permission before a real test. You can choose a different idea.` : FOUNDATION_QUEST.example}
        pictureKind={selectedProblem === 2 ? 'help' : 'waiting'}
        actionLabel={step === 7 ? 'Go To S.T.E.M.Sin' : undefined}
        onAction={step === 7 ? () => navigate('stemSin') : undefined} />

      {step === 1 && <div id="foundation-lunch-scene"><FoundationQuestScene selectedIndex={selectedProblem} onSelect={chooseProblem} /></div>}
      {step === 2 && <section id="foundation-people" className={styles.foundationQuestChoiceStage}>
        <span>THINK ABOUT PEOPLE</span><h2>Who feels this problem?</h2><p>You noticed: <strong>{selected?.label}</strong></p>
        <div className={styles.foundationQuestBigChoices} aria-label="Choose who is affected">{FOUNDATION_PEOPLE.map((option) => <button type="button" key={option} aria-pressed={who === option} onClick={() => chooseWho(option)}><UsersRound size={24} /><strong>{option}</strong><ChevronRight size={19} /></button>)}</div>
      </section>}
      {step === 3 && <section id="foundation-ideas" className={styles.foundationQuestChoiceStage}>
        <span>BUILD AN IDEA</span><h2>What would you try first?</h2><p>Pick one move, or describe your own. Later, you can test it and change it.</p>
        <div className={styles.foundationQuestBigChoices} aria-label="Choose a change to try">{ideas.map((option) => <button type="button" key={option} aria-pressed={idea === option} onClick={() => chooseIdea(option)}><Lightbulb size={24} /><strong>{option}</strong><ChevronRight size={19} /></button>)}</div>
        <label htmlFor="daily-quest-answer">Your own idea, optional</label>
        <textarea id="daily-quest-answer" className={styles.dailyQuestTextarea} value={text} onChange={(event) => setText(event.target.value)} placeholder="I noticed… I would try…" />
        <VoiceCapture prompt={FOUNDATION_QUEST.prompt} currentValue={text} onConfirm={setText} />
        <button type="button" className={ui.btnGhost} disabled={!text.trim()} onClick={useOwnIdea}>Review My Own Idea</button>
      </section>}
      {step === 4 && <section id="foundation-coach" className={styles.foundationQuestChoiceStage} aria-label="Responsive teaching checkpoint">
        <span>TRY YOUR THINKING</span><h2>{LUNCH_LINE_COACH[selectedProblem]?.question}</h2>
        <p>Choose an answer. Your guide will explain or give you a clue to help you try again.</p>
        <div className={styles.foundationQuestBigChoices} aria-label="Choose how to test your idea">
          {(LUNCH_LINE_COACH[selectedProblem]?.choices || []).map((choice, index) => (
            <button type="button" key={choice} aria-pressed={coachChoice === index}
              disabled={coachPassed} onClick={() => respondToCoach(index)}>
              <Lightbulb size={24} /><strong>{choice}</strong><ChevronRight size={19} />
            </button>
          ))}
        </div>
        {coachFeedback && <div role="status" aria-live="polite" className={styles.foundationCoachFeedback} data-result={coachPassed ? 'ready' : 'retry'}>
          <strong>{coachPassed ? 'YOU REASONED THROUGH IT' : 'HERE IS A CLUE'}</strong>
          <p>{coachFeedback}</p>
          <small>{coachPassed ? 'This demonstrates a practice response, not real-world mastery.' : 'Try another option. You can ask a facilitator for help.'}</small>
        </div>}
        {coachPassed && <LunchLineComparison />}
        {coachPassed && <button type="button" className={styles.foundationQuestFinish} onClick={() => setStep(5)}>Grow My Thinking <ChevronRight size={20} /></button>}
      </section>}
      {step === 5 && <section id="foundation-grow" className={styles.foundationQuestChoiceStage} aria-label="Growth learning checkpoint">
        <span>GROW · NEW SITUATION</span><h2>{FOUNDATION_GROW.title}</h2>
        <p>{FOUNDATION_GROW.scenario}</p>
        <h3>{FOUNDATION_GROW.question}</h3>
        <div className={styles.foundationQuestBigChoices} aria-label="Choose your growth answer">
          {FOUNDATION_GROW.choices.map((choice, index) => <button type="button" key={choice}
            aria-pressed={growthChoice === index} disabled={growthPassed} onClick={() => respondToGrowth(index)}>
            <Lightbulb size={24}/><strong>{choice}</strong><ChevronRight size={19}/>
          </button>)}
        </div>
        {growthFeedback && <div role="status" aria-live="polite" className={styles.foundationCoachFeedback} data-result={growthPassed ? 'ready' : 'retry'}>
          <strong>{growthPassed ? 'YOU APPLIED YOUR LEARNING' : 'LET US THINK AGAIN'}</strong>
          <p>{growthFeedback}</p>
          <small>{growthPassed ? 'This is a guided transfer exercise, not proof of independent mastery.' : 'Try another idea or ask a facilitator for support.'}</small>
        </div>}
        {growthPassed && <button type="button" className={styles.foundationQuestFinish} onClick={() => setStep(6)}>Reflect on My Growth <ChevronRight size={20}/></button>}
      </section>}
      {step === 6 && <section id="foundation-review" className={styles.foundationQuestReview}>
        <span>GROW · REFLECT AND REVIEW</span><h2>What changed in your thinking?</h2>
        <p>{FOUNDATION_GROW.reflectionPrompt}</p>
        <label htmlFor="foundation-growth-reflection">My learning reflection</label>
        <textarea id="foundation-growth-reflection" className={styles.dailyQuestTextarea} value={growthReflection}
          onChange={(event) => setGrowthReflection(event.target.value)}
          placeholder="I learned to check my idea by…"/>
        <p role="status" aria-live="polite">{reflectionReview.feedback}</p>
        <p>Your own words will be saved for facilitator review, not automatically graded by AI.</p>
        <h3>Review your first problem and your plan</h3>
        <div className={styles.foundationQuestReviewGrid}>
          <div><small>I NOTICED</small><strong>{selected?.label}</strong></div>
          <div><small>IT AFFECTS</small><strong>{who}</strong></div>
          <div><small>I WOULD TRY</small><strong>{idea}</strong></div>
        </div>
        <label htmlFor="daily-quest-answer">Your own words, optional</label>
        <textarea id="daily-quest-answer" className={styles.dailyQuestTextarea} value={text} onChange={(event) => setText(event.target.value)} placeholder="Add your own words if you want." />
        <VoiceCapture prompt={FOUNDATION_QUEST.prompt} currentValue={text} onConfirm={setText} />
        <p>{text.trim() ? 'Your words, choices, and guided practice response will be saved.' : 'Your selected choices and guided practice response will be saved. No mastery claim is created.'}</p>
        <p>Guided reasoning attempts: {coachAttempts}. New-situation attempts: {growthAttempts}. A facilitator must verify any actual practical skill.</p>
        <button type="button" className={styles.foundationQuestFinish} disabled={!canSave || (idea === 'Own written idea' && !text.trim())} onClick={save}>{complete ? 'Update My Proof' : 'Finish My First Quest'}<CheckCircle2 size={20} /></button>
      </section>}
      {step === 7 && <section id="foundation-complete" className={styles.foundationQuestComplete}>
        <CheckCircle2 size={42} /><span>RESPONSE SAVED</span><h2>You chose a move to try.</h2><p>{proofDescription(pilotProgress, 'dailyQuest')}</p>
        <p>GROW reflection: {pilotProgress.dailyQuestGrowthProof?.reflection || 'No reflection recorded'}</p>
        <p>Learning practice saved for facilitator review. A selected idea and a guided correct answer are not independent mastery.</p>
        <details className={styles.foundationQuestTest}>
          <summary>Try a Real Test</summary>
          <FoundationSortingTest />
        </details>
        <button type="button" className={ui.btnGhost} onClick={() => setStep(6)}>Review My Response</button>
      </section>}
      {step > 1 && step < 7 && <div className={styles.actions}>
        <button type="button" className={ui.btnGhost} onClick={() => setStep(step - 1)}>Back One Step</button>
        <button type="button" className={ui.btnGhost} onClick={() => setStep(1)}>Choose Another Problem</button>
      </div>}
      <p className={styles.draftNote}>{step === 7 ? 'Saved on this tablet. Facilitator verification remains separate.' : 'Your selections, coaching attempts, and draft are kept on this tablet as you go.'}</p>
      <footer className={styles.foundationQuestSupport}><BookOpenCheck size={18} /><span><strong>App:</strong> see + choose + experience. <strong>Workbook:</strong> think + write + discuss with support.</span></footer>
    </section>
  </Shell>;
}
