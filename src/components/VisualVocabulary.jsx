import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpenText, CheckCircle2, Eye, Headphones, Square, Volume2 } from 'lucide-react';
import VisualTeachingScene from './VisualTeachingScene';
import { GuideAvatar } from './YEPGuide';
import { getVisualVocabulary } from '../data/visualVocabulary';
import styles from './VisualVocabulary.module.css';

const SCENARIOS = {
  waiting: {
    title: 'The supply line is backing up.',
    subtitle: 'Three people need the same supplies, but nobody knows where things belong.',
    options: [
      { label: 'The team is waiting', feedback: 'That is visible: people are losing time. Who feels this delay?', accepted: true },
      { label: 'Nobody needs anything', feedback: 'Look closer. People are waiting for a supply. There is a real need to investigate.' },
      { label: 'The boxes are too colorful', feedback: 'Color might matter in a design, but what is stopping people from completing their task?' }
    ],
    takeaway: 'A problem is a need or obstacle we can observe and investigate.'
  },
  notice: {
    title: 'Something is happening in the workspace.',
    subtitle: 'Watch the items closely before choosing what you noticed.',
    options: [
      { label: 'A pencil is falling', feedback: 'You noticed a specific event. Now think about what would help.', accepted: true },
      { label: 'Everything is perfectly organized', feedback: 'There is an item out of place. Look for evidence in the picture.' },
      { label: 'Someone has already fixed it', feedback: 'The scene shows the problem, not a verified fix.' }
    ],
    takeaway: 'A strong idea starts with noticing what is really happening.'
  },
  sort: {
    title: 'The supplies need a better system.',
    subtitle: 'Study the workspace and look for a way to make things easier to find.',
    options: [
      { label: 'Put similar supplies together', feedback: 'That is a useful organizing idea. Next, test whether it saves time.', accepted: true },
      { label: 'Mix all the supplies again', feedback: 'That makes finding items harder. Think about grouping by purpose.' },
      { label: 'Throw away every item', feedback: 'The supplies are useful; the problem is how they are organized.' }
    ],
    takeaway: 'Sorting is a small system that makes a task easier.'
  }
};

export default function VisualVocabulary({ mode, screen }) {
  const card = getVisualVocabulary(mode, screen);
  const [stage, setStage] = useState('watch');
  const [choice, setChoice] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [audioMessage, setAudioMessage] = useState('');
  const utteranceRef = useRef(null);
  const supported = typeof window !== 'undefined' && !!window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function';

  useEffect(() => {
    setStage('watch'); setChoice(null); setSpeaking(false); setAudioMessage('');
    return () => {
      if (utteranceRef.current) {
        utteranceRef.current.onstart = null;
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
        window.speechSynthesis?.cancel();
        utteranceRef.current = null;
      }
    };
  }, [mode, screen]);

  if (!card) return null;
  const scenario = SCENARIOS[card.picture] || {
    title: 'What do you notice in this situation?',
    subtitle: card.example,
    options: [
      { label: 'Notice a real need and explain it', feedback: 'That is a useful first step. Look for evidence before choosing a solution.', accepted: true },
      { label: 'Guess without looking', feedback: 'Try observing the situation before making a claim.' },
      { label: 'Skip the problem and choose a solution', feedback: 'Start by understanding the need before deciding what to build.' }
    ],
    takeaway: card.meaning
  };
  function stop() {
    const speech = utteranceRef.current;
    if (speech) {
      speech.onstart = null; speech.onend = null; speech.onerror = null;
      utteranceRef.current = null;
      window.speechSynthesis?.cancel();
    }
    setSpeaking(false);
  }
  function speak() {
    if (!supported) { setAudioMessage('Audio unavailable. Follow the visible explanation.'); return; }
    if (speaking) { stop(); return; }
    stop(); setAudioMessage('Preparing narration...');
    try {
      const utterance = new window.SpeechSynthesisUtterance(
        `${scenario.title} ${scenario.subtitle} ${card.word} means ${card.meaning} Look at the scene, then choose what you notice.`
      );
      utterance.lang = 'en-US';
      utterance.rate = mode === 'explorer' ? 0.87 : 0.95;
      utteranceRef.current = utterance;
      utterance.onstart = () => {
        if (utteranceRef.current !== utterance) return;
        setSpeaking(true); setAudioMessage('Guide speaking. Tap Stop to end narration.');
      };
      utterance.onend = () => {
        if (utteranceRef.current !== utterance) return;
        utteranceRef.current = null; setSpeaking(false); setAudioMessage('Narration finished.');
      };
      utterance.onerror = () => {
        if (utteranceRef.current !== utterance) return;
        utteranceRef.current = null; setSpeaking(false); setAudioMessage('Narration unavailable. The lesson stays readable.');
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      utteranceRef.current = null; setSpeaking(false); setAudioMessage('Audio could not start. Continue using the scene.');
    }
  }
  function changeStage(next) { stop(); setStage(next); }
  const picked = choice === null ? null : scenario.options[choice];

  return <section className={styles.card} data-lane={mode} aria-label="YEP interactive visual lesson">
    <div className={styles.topline}><span>YEP · VISUAL LEARNING</span><span>SEE IT · HEAR IT · SOLVE IT</span></div>
    <div className={styles.heading}>
      <div><span className={styles.chapter}>DAILY TEACHING SCENE</span><h2>{scenario.title}</h2><p>{scenario.subtitle}</p></div>
      <div className={styles.guide} aria-label="Animated YEP teaching guide"><GuideAvatar speaking={speaking} gesture={stage === 'solve' ? 'point' : speaking ? 'explain' : 'open'} /><span>{speaking ? 'GUIDE SPEAKING' : 'YOUR YEP GUIDE'}</span></div>
    </div>
    <div className={styles.tabs} role="group" aria-label="Select how to learn">
      <button type="button" aria-pressed={stage==='watch'} onClick={()=>changeStage('watch')}><Eye size={19}/> WATCH</button>
      <button type="button" aria-pressed={stage==='listen'} onClick={()=>changeStage('listen')}><Headphones size={19}/> LISTEN</button>
      <button type="button" aria-pressed={stage==='solve'} onClick={()=>changeStage('solve')}><CheckCircle2 size={19}/> SOLVE</button>
    </div>
    <div className={styles.scene} data-stage={stage}>
      <div className={styles.sceneArt}><VisualTeachingScene kind={card.picture} label={`Illustrated situation: ${scenario.title}`}/></div>
      {stage==='watch' && <div className={styles.sceneOverlay}><strong>LOOK CLOSELY</strong><span>Find the problem before making a decision.</span></div>}
      {stage==='listen' && <div className={styles.sceneOverlay}><strong>HEAR WHAT'S HAPPENING</strong><button type="button" disabled={!supported} onClick={speak}>{speaking?<Square size={19}/>:<Volume2 size={19}/>} {speaking?'Stop guide':'Play guide'}</button><span role="status">{audioMessage}</span></div>}
    </div>
    {stage==='watch' && <button className={styles.primary} type="button" onClick={()=>changeStage('listen')}>I SEE THE SCENE · HEAR THE GUIDE <ArrowRight size={19}/></button>}
    {stage==='listen' && <button className={styles.primary} type="button" onClick={()=>changeStage('solve')}>NOW LET ME SOLVE IT <ArrowRight size={19}/></button>}
    {stage==='solve' && <div className={styles.activity}>
      <h3>What do you see?</h3><p>Tap a decision. The guide will explain your choice.</p>
      <div className={styles.choices}>{scenario.options.map((option,i)=><button key={option.label} type="button" aria-pressed={choice===i} onClick={()=>setChoice(i)}>{option.label}<ArrowRight size={18}/></button>)}</div>
      {picked&&<div className={styles.feedback} role="status"><strong>{picked.accepted?'GOOD OBSERVATION':'LOOK AGAIN'}</strong><p>{picked.feedback}</p></div>}
      <div className={styles.finish}><span>NOW YOU KNOW</span><strong>{scenario.takeaway}</strong></div>
    </div>}
    <details className={styles.vocabulary}><summary><BookOpenText size={18}/> Learn the word: {card.word}</summary><p><strong>{card.word}</strong> means {card.meaning}</p><p>{card.example}</p></details>
    <p className={styles.disclaimer}>Illustrated practice scene. Your answer here is not saved as FINISHER proof; continue the Daily Quest below to save your work.</p>
  </section>;
}
