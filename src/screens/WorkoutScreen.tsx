import { useEffect, useRef, useState } from '@lynx-js/react';
import { Button as LynxButton } from '@lynx-js/lynx-ui';
import { Icon } from '../components/Icon.js';
import { KeyPad } from '../components/KeyPad.js';
import { ProgressBar } from '../components/UI.js';
import { ConfirmSheet } from '../components/Feedback.js';
import { useApp, type WorkoutSession } from '../app/providers/AppStore.js';
import { useViewport } from '../utils/viewport.js';
import { createWorkout, dailyChallengeQuestions } from '../services/questionEngine/index.js';
import { evaluateAnswer, shouldAutoSubmit } from '../features/evaluate.js';
import { getMode } from '../features/modes.js';
import { mulberry32 } from '../utils/rng.js';
import type { AnswerRecord, Question, WorkoutSummary } from '../features/types.js';
import { scoreFor, xpFor } from '../services/scoring/xp.js';
import type { MessageKey } from '../services/localization/index.js';

type Phase = 'memorize' | 'question' | 'feedback';

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return `${minutes}:${`${seconds}`.padStart(2, '0')}`;
}

function buildQueue(session: WorkoutSession): Question[] {
  if (session.questions && session.questions.length > 0) return session.questions;
  if (session.challengeDate) {
    return dailyChallengeQuestions(
      session.challengeDate,
      session.config.count,
      session.config.difficulty,
    );
  }
  const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  return createWorkout(
    session.config.mode,
    session.config.difficulty,
    session.config.count,
    mulberry32(seed),
    session.config.table,
  );
}

/** Distraction-free workout surface: prompt, timer, keypad, feedback. */
export function WorkoutScreen() {
  const {
    session,
    theme,
    t,
    tab,
    settings,
    setBackInterceptor,
    recordWorkout,
    showResults,
    playSound,
    haptic,
    tapFeedback,
    showToast,
    setTab,
  } = useApp();
  const vp = useViewport();

  /* ---- one-time queue setup (runs before the first useState) ---- */
  const queueRef = useRef<Question[] | null>(null);
  const allRef = useRef<Question[] | null>(null);
  if (queueRef.current === null && session) {
    queueRef.current = buildQueue(session);
    allRef.current = queueRef.current;
  }
  const queue = queueRef.current ?? [];
  const firstQuestion = queue[0];
  const initialPhase: Phase = firstQuestion?.memorize ? 'memorize' : 'question';

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const [input, setInput] = useState('');
  const [remaining, setRemaining] = useState(session?.config.seconds ?? 0);
  const [memorizeLeft, setMemorizeLeft] = useState(firstQuestion?.memorize?.seconds ?? 3);
  const [quitOpen, setQuitOpen] = useState(false);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [lastAccepted, setLastAccepted] = useState('');

  const recordsRef = useRef<AnswerRecord[]>([]);
  const indexRef = useRef(0);
  const phaseRef = useRef<Phase>(initialPhase);
  const startedAtRef = useRef(Date.now());
  const questionStartRef = useRef(Date.now());
  const finishedRef = useRef(false);
  const retryUsedRef = useRef(false);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishRef = useRef<(timedOut?: boolean, endedOnMistake?: boolean) => void>(() => undefined);

  const question = queue[index];

  /* ---------------- lifecycle ---------------- */

  useEffect(() => {
    try {
      NativeModules.MathApp.setKeepScreenOn(true);
    } catch {
      // Optional host feature.
    }
    return () => {
      try {
        NativeModules.MathApp.setKeepScreenOn(false);
      } catch {
        // Optional host feature.
      }
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    };
  }, []);

  useEffect(() => {
    setBackInterceptor(() => {
      'background only';
      setQuitOpen(true);
      return true;
    });
    return () => setBackInterceptor(null);
  }, [setBackInterceptor]);

  const goHome = () => {
    'background only';
    setQuitOpen(false);
    setTab(tab);
  };

  /* ---------------- memorise countdown ---------------- */

  const revealQuestion = () => {
    'background only';
    questionStartRef.current = Date.now();
    phaseRef.current = 'question';
    setPhase('question');
  };

  const memorizeSeconds = question?.memorize?.seconds ?? 3;
  useEffect(() => {
    if (phase !== 'memorize') return;
    setMemorizeLeft(memorizeSeconds);
    const interval = setInterval(() => {
      setMemorizeLeft((prev) => Math.max(1, prev - 1));
    }, 1000);
    const timer = setTimeout(revealQuestion, memorizeSeconds * 1000);
    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index, memorizeSeconds]);

  /* ---------------- workout countdown ---------------- */

  const timed = Boolean(session?.config.timed);
  const totalSeconds = session?.config.seconds ?? 0;
  useEffect(() => {
    if (!timed) return;
    const started = Date.now();
    const tick = setInterval(() => {
      const left = Math.max(0, totalSeconds - Math.floor((Date.now() - started) / 1000));
      setRemaining(left);
      if (left <= 0) {
        clearInterval(tick);
        finishRef.current(true);
      }
    }, 300);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timed, totalSeconds]);

  /* ---------------- flow ---------------- */

  const advance = () => {
    'background only';
    const next = indexRef.current + 1;
    const currentQueue = queueRef.current ?? [];
    if (next < currentQueue.length) {
      indexRef.current = next;
      setIndex(next);
      setInput('');
      setLastCorrect(null);
      const nextQuestion = currentQueue[next];
      if (nextQuestion.memorize) {
        phaseRef.current = 'memorize';
        setPhase('memorize');
      } else {
        questionStartRef.current = Date.now();
        phaseRef.current = 'question';
        setPhase('question');
      }
      return;
    }
    finishRef.current(false);
  };

  const record = (given: string, correct: boolean, accepted: string) => {
    'background only';
    const current = (queueRef.current ?? [])[indexRef.current];
    if (!current) return;
    recordsRef.current.push({
      questionKey: current.key,
      prompt: current.prompt,
      given,
      expected: accepted,
      correct,
      ms: Math.max(1, Date.now() - questionStartRef.current),
    });
    setLastCorrect(correct);
    setLastAccepted(accepted);
    phaseRef.current = 'feedback';
    setPhase('feedback');
    if (correct) {
      if (settings.sound) playSound('correct');
      if (settings.haptics) haptic('light');
    } else {
      if (settings.sound) playSound('wrong');
      if (settings.haptics) haptic('medium');
    }
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    const stopOnMistake = session?.config.mode === 'no_mistake' && !correct;
    const delayMs = correct ? 920 : 1250;
    feedbackTimer.current = setTimeout(() => {
      if (stopOnMistake) {
        finishRef.current(false, true);
      } else {
        advance();
      }
    }, delayMs);
  };

  const submit = () => {
    'background only';
    if (phaseRef.current !== 'question' || !question) return;
    if (question.kind === 'choice') return;
    if (input.trim() === '') return;
    const evaluation = evaluateAnswer(question, input);
    record(input, evaluation.correct, evaluation.accepted);
  };

  const handleInputChange = (next: string) => {
    'background only';
    setInput(next);
    if (phaseRef.current !== 'question' || !question) return;
    const matched = shouldAutoSubmit(question, next);
    if (matched) {
      record(next, matched.correct, matched.accepted);
    }
  };

  const choose = (choiceIndex: number) => {
    'background only';
    if (phaseRef.current !== 'question' || !question) return;
    const evaluation = evaluateAnswer(question, String(choiceIndex));
    record(String(choiceIndex), evaluation.correct, evaluation.accepted);
  };

  const finish = (timedOut = false, endedOnMistake = false) => {
    'background only';
    if (finishedRef.current || !session) return;

    const records = recordsRef.current;
    const config = session.config;

    // One retry round for missed questions when the user asked for it (only if time didn't expire or sudden-death).
    if (!timedOut && !endedOnMistake && config.retryIncorrect && !retryUsedRef.current && records.length > 0) {
      const missedKeys = new Set(records.filter((r) => !r.correct).map((r) => r.questionKey));
      const retryQueue = (allRef.current ?? []).filter((q) => missedKeys.has(q.key));
      if (retryQueue.length > 0) {
        retryUsedRef.current = true;
        queueRef.current = retryQueue;
        indexRef.current = 0;
        setIndex(0);
        setInput('');
        setLastCorrect(null);
        questionStartRef.current = Date.now();
        const startsWithMemory = Boolean(retryQueue[0].memorize);
        phaseRef.current = startsWithMemory ? 'memorize' : 'question';
        setPhase(phaseRef.current);
        showToast(t('config.retryHint'));
        return;
      }
    }

    finishedRef.current = true;
    const correct = records.filter((r) => r.correct).length;
    const incorrect = records.length - correct;
    const accuracy = records.length > 0 ? Math.round((correct / records.length) * 100) : 0;
    const totalMs = records.reduce((sum, r) => sum + r.ms, 0);
    const averageMs = records.length > 0 ? Math.round(totalMs / records.length) : 0;
    const fastestMs = records.length > 0 ? Math.min(...records.map((r) => r.ms)) : 0;
    const correctRecords = records.filter((r) => r.correct);
    const fastestCorrectMs = correctRecords.length > 0 ? Math.min(...correctRecords.map((r) => r.ms)) : 0;
    const questionsPerMinute =
      records.length > 0 && totalMs > 0 ? Math.round((records.length * 600000) / totalMs) / 10 : 0;

    const summary: WorkoutSummary = {
      config,
      records,
      correct,
      incorrect,
      accuracy,
      totalMs,
      averageMs,
      fastestMs,
      fastestCorrectMs,
      questionsPerMinute,
      xp: 0,
      score: scoreFor(correct, records.length, config.difficulty),
      startedAt: startedAtRef.current,
      finishedAt: Date.now(),
      newAchievements: [],
      personalBest: false,
      previousBestAccuracy: 0,
      endedOnMistake,
      challengeDate: session.challengeDate,
    };
    summary.xp = xpFor(summary);

    const { unlocked, xpGained } = recordWorkout(summary);
    summary.newAchievements = unlocked;
    summary.xp = xpGained;

    if (settings.sound) {
      playSound(unlocked.length > 0 ? 'achievement' : 'complete');
    }
    if (settings.haptics) {
      haptic('success');
    }

    // Offer the questions still wrong after any retry round.
    const lastByKey = new Map<string, AnswerRecord>();
    for (const r of records) lastByKey.set(r.questionKey, r);
    const retryQuestions = (allRef.current ?? []).filter((q) => {
      const last = lastByKey.get(q.key);
      return last !== undefined && !last.correct;
    });

    showResults({ summary, retryQuestions });
  };
  finishRef.current = finish;

  /* ---------------- render ---------------- */

  if (!session || !question) {
    return (
      <view
        style={{
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: '0px',
          width: '100%',
          height: '100%',
          backgroundColor: theme.bg,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <text style={{ fontSize: '16px', color: theme.muted }}>{t('toast.needWorkout')}</text>
        <LynxButton
          onClick={goHome}
          className="aru-pressable"
          style={{
            marginTop: '16px',
            paddingLeft: '24px',
            paddingRight: '24px',
            height: '46px',
            borderRadius: '23px',
            backgroundColor: theme.primary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <text style={{ fontSize: '15px', fontWeight: '700', color: '#FFFFFF' }}>
            {t('results.home')}
          </text>
        </LynxButton>
      </view>
    );
  }

  const config = session.config;
  const meta = getMode(config.mode);
  const isFeedback = phase === 'feedback';
  const memorizing = phase === 'memorize';
  const total = retryUsedRef.current ? queue.length : (allRef.current?.length ?? queue.length);
  const progressPercent = total > 0 ? ((index + 1) / total) * 100 : 0;
  const correctCount = recordsRef.current.filter((r) => r.correct).length;
  const attemptedCount = recordsRef.current.length;
  const liveAccuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 100;

  const allowsDecimal = meta.allowsDecimal || question.kind === 'decimal';
  const allowsNegative = meta.allowsNegative || question.answer < 0;
  const allowsFraction = question.kind === 'fraction';

  return (
    <view
      style={{
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: '0px',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* header */}
      <view
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: '16px',
          paddingRight: '16px',
          paddingTop: '16px',
          paddingBottom: '8px',
        }}
      >
        <LynxButton
          onClick={() => {
            tapFeedback();
            setQuitOpen(true);
          }}
          className="aru-pressable"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '19px',
            backgroundColor: theme.glassSurface,
            backgroundImage: theme.glassGradient,
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: theme.glassBorder,
            boxShadow: theme.shadowUp,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="close" size={18} color={theme.text} />
        </LynxButton>
        <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <text style={{ fontSize: '13.5px', fontWeight: '700', color: theme.muted }}>
            {t(meta.labelKey as MessageKey)}
          </text>
        </view>
        <view
          style={{
            minWidth: '64px',
            height: '38px',
            borderRadius: '19px',
            backgroundColor: theme.glassSurface,
            backgroundImage: theme.glassGradient,
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: theme.glassBorder,
            boxShadow: theme.shadowUp,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingLeft: '12px',
            paddingRight: '12px',
            gap: '6px',
          }}
        >
          <Icon
            name={config.mode === 'no_mistake' ? 'shield' : 'target'}
            size={15}
            color={theme.primary}
          />
          <text style={{ fontSize: '15px', fontWeight: '800', color: theme.text }}>
            {config.mode === 'accuracy_challenge' ? `${liveAccuracy}%` : `${correctCount}`}
          </text>
        </view>
      </view>

      {/* progress + timer */}
      <view style={{ paddingLeft: '20px', paddingRight: '20px', display: 'flex', flexDirection: 'column' }}>
        <ProgressBar percent={progressPercent} height={7} />
        <view
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: '7px',
            marginBottom: '4px',
          }}
        >
          <text style={{ fontSize: '12.5px', color: theme.muted }}>
            {t('workout.progress', { current: index + 1, total })}
          </text>
          <text
            style={{
              fontSize: '13px',
              fontWeight: '800',
              color: config.timed && remaining <= 10 ? theme.error : theme.primary,
            }}
          >
            {config.timed
              ? formatClock(remaining)
              : `${t('workout.score')} ${correctCount}`}
          </text>
        </view>
      </view>

      {/* question stage */}
      <view
        style={{
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: '0px',
          paddingLeft: '24px',
          paddingRight: '24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {memorizing ? (
          <view
            className="aru-grow"
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}
          >
            <view
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: '7px',
                paddingLeft: '14px',
                paddingRight: '14px',
                paddingTop: '7px',
                paddingBottom: '7px',
                borderRadius: '14px',
                backgroundColor: `${theme.primary}18`,
                marginBottom: '18px',
              }}
            >
              <Icon name="brain" size={16} color={theme.primary} />
              <text style={{ fontSize: '13px', fontWeight: '800', color: theme.primary }}>
                {`${
                  question.memorize
                    ? t(question.memorize.labelKey as MessageKey)
                    : t('workout.memorize')
                } · ${memorizeLeft}s`}
              </text>
            </view>
            <text
              style={{
                fontSize: '38px',
                fontWeight: '800',
                color: theme.text,
                textAlign: 'center',
                lineHeight: '52px',
                letterSpacing: '1px',
              }}
            >
              {question.memorize?.display ?? ''}
            </text>
            <text style={{ fontSize: '14px', color: theme.muted, marginTop: '18px', textAlign: 'center' }}>
              {t('workout.memorizeHint')}
            </text>
            <view
              bindtap={() => {
                tapFeedback();
                revealQuestion();
              }}
              className="aru-pressable"
              style={{
                marginTop: '18px',
                paddingLeft: '18px',
                paddingRight: '18px',
                height: '38px',
                borderRadius: '19px',
                backgroundColor: theme.glassSurface,
                backgroundImage: theme.glassGradient,
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: theme.glassBorder,
                boxShadow: theme.shadowUp,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <text style={{ fontSize: '13px', fontWeight: '700', color: theme.primary }}>
                {t('workout.reveal')}
              </text>
            </view>
          </view>
        ) : isFeedback ? (
          <view
            key={`fb-${index}-${lastCorrect ? 'ok' : 'no'}`}
            className={lastCorrect ? 'mb-ans-correct' : 'mb-ans-wrong'}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
              maxWidth: '340px',
              paddingTop: '24px',
              paddingBottom: '24px',
              paddingLeft: '20px',
              paddingRight: '20px',
              borderRadius: '28px',
              backgroundColor: theme.glassSurface,
              backgroundImage: theme.glassGradient,
              borderWidth: '1.5px',
              borderStyle: 'solid',
              borderColor: lastCorrect ? `${theme.success}66` : `${theme.error}66`,
              boxShadow: lastCorrect
                ? `0 16px 34px ${theme.success}34`
                : `0 16px 34px ${theme.error}30`,
            }}
            bindtap={() => {
              'background only';
              if (phaseRef.current === 'feedback' && feedbackTimer.current) {
                clearTimeout(feedbackTimer.current);
                advance();
              }
            }}
          >
            <view
              style={{
                width: '78px',
                height: '78px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                marginBottom: '14px',
              }}
            >
              {lastCorrect ? (
                <view
                  className="mb-halo-ring"
                  style={{
                    position: 'absolute',
                    width: '78px',
                    height: '78px',
                    borderRadius: '39px',
                    borderWidth: '3px',
                    borderStyle: 'solid',
                    borderColor: theme.success,
                  }}
                />
              ) : null}
              <view
                className="mb-badge-pop"
                style={{
                  width: '74px',
                  height: '74px',
                  borderRadius: '37px',
                  backgroundColor: lastCorrect ? theme.successSoft : theme.errorSoft,
                  borderWidth: '1.5px',
                  borderStyle: 'solid',
                  borderColor: lastCorrect ? `${theme.success}55` : `${theme.error}55`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon
                  name={lastCorrect ? 'check' : 'close'}
                  size={36}
                  color={lastCorrect ? theme.success : theme.error}
                  strokeWidth={2.7}
                />
              </view>
            </view>
            <text
              style={{
                fontSize: '24px',
                fontWeight: '800',
                color: lastCorrect ? theme.success : theme.error,
              }}
            >
              {lastCorrect ? t('workout.correct') : t('workout.incorrect')}
            </text>
            <view
              style={{
                marginTop: '10px',
                paddingLeft: '14px',
                paddingRight: '14px',
                paddingTop: '6px',
                paddingBottom: '6px',
                borderRadius: '999px',
                backgroundColor: lastCorrect ? `${theme.success}1C` : `${theme.error}16`,
              }}
            >
              <text
                style={{
                  fontSize: '18px',
                  fontWeight: '800',
                  color: lastCorrect ? theme.success : theme.text,
                  textAlign: 'center',
                }}
              >
                {question.prompt.includes('?') || question.prompt.includes('=')
                  ? lastAccepted
                  : `${question.prompt} = ${lastAccepted}`}
              </text>
            </view>
            {question.explanation ? (
              <text
                style={{
                  fontSize: '13px',
                  color: theme.muted,
                  marginTop: '12px',
                  textAlign: 'center',
                  lineHeight: '19px',
                  maxWidth: '290px',
                }}
              >
                {question.explanation}
              </text>
            ) : null}
          </view>
        ) : (
          <view
            key={`q-${index}`}
            className="mb-question-in"
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}
          >
            <text
              style={{
                width: '100%',
                fontSize:
                  question.prompt.length > 18
                    ? vp.compactWidth
                      ? '26px'
                      : '30px'
                    : vp.compactWidth || vp.compactHeight
                      ? '36px'
                      : '42px',
                fontWeight: '800',
                color: theme.text,
                textAlign: 'center',
                letterSpacing: '0.5px',
                lineHeight: question.prompt.length > 18 ? '38px' : '48px',
              }}
            >
              {question.prompt}
            </text>

            {question.kind === 'choice' ? (
              <view
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  marginTop: '26px',
                  width: '100%',
                  maxWidth: '460px',
                }}
              >
                {(question.choices ?? []).map((choice, choiceIndex) => (
                  <LynxButton
                    key={choice}
                    onClick={() => choose(choiceIndex)}
                    className="aru-pressable"
                    style={{
                      paddingLeft: '22px',
                      paddingRight: '22px',
                      height: '54px',
                      borderRadius: '27px',
                      backgroundColor: theme.glassSurface,
                      backgroundImage: theme.glassGradient,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      borderColor: theme.glassBorder,
                      boxShadow: theme.shadowUp,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '7px',
                    }}
                  >
                    <text style={{ fontSize: '20px', fontWeight: '700', color: theme.text }}>
                      {choice}
                    </text>
                  </LynxButton>
                ))}
              </view>
            ) : (
              <view
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  marginTop: '18px',
                }}
              >
                <text style={{ fontSize: '13px', color: theme.muted, marginBottom: '10px' }}>
                  {t('workout.question')}
                </text>
                <view
                  style={{
                    minWidth: vp.compactWidth ? '140px' : '170px',
                    height: vp.compactHeight ? '56px' : '66px',
                    borderRadius: '22px',
                    backgroundColor: theme.inset,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: input !== '' ? `${theme.primary}70` : theme.insetBorder,
                    boxShadow: theme.shadowDown,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingLeft: '22px',
                    paddingRight: '22px',
                  }}
                >
                  <text
                    style={{
                      fontSize: input === '' ? '26px' : '34px',
                      fontWeight: '800',
                      color: input === '' ? theme.muted : theme.text,
                    }}
                  >
                    {input === '' ? '—' : input}
                  </text>
                </view>
              </view>
            )}
          </view>
        )}
      </view>

      {/* input area */}
      <view
        style={{
          paddingLeft: '18px',
          paddingRight: '18px',
          paddingBottom: '22px',
          width: '100%',
          maxWidth: '480px',
          alignSelf: 'center',
        }}
      >
        {!memorizing && !isFeedback && question.kind !== 'choice' ? (
          <KeyPad
            kind={config.keypad}
            value={input}
            onChange={handleInputChange}
            allowsDecimal={allowsDecimal}
            allowsNegative={allowsNegative}
            allowsFraction={allowsFraction}
            onSubmit={submit}
            submitLabel={t('workout.enter')}
            disabled={phase !== 'question'}
          />
        ) : (
          <view
            style={{
              height: '54px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <text style={{ fontSize: '13px', color: theme.muted }}>
              {isFeedback ? t('common.next') : t('workout.memorizeHint')}
            </text>
          </view>
        )}
      </view>

      <ConfirmSheet
        open={quitOpen}
        title={t('workout.quitTitle')}
        body={t('workout.quitBody')}
        confirmLabel={t('workout.quit')}
        cancelLabel={t('workout.stay')}
        destructive
        onConfirm={goHome}
        onCancel={() => setQuitOpen(false)}
      />
    </view>
  );
}
