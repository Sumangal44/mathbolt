import { useMemo, useState } from '@lynx-js/react';
import { Screen, Card, SectionHeader, Button } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import { useApp } from '../app/providers/AppStore.js';
import { LESSON_INDEX, LESSON_GROUP_LABEL_KEYS } from '../app/data/lessons.js';
import { createWorkout } from '../services/questionEngine/index.js';
import { hashString, mulberry32 } from '../utils/rng.js';
import { formatAnswer } from '../features/evaluate.js';

/** Single lesson: explanation, worked examples, steps, quick check, practice, completion. */
export function LessonScreen({ id }: { id: string }) {
  const { t, theme, profile, push, pop, completeLesson, showToast, tapFeedback } = useApp();
  const lesson = LESSON_INDEX[id];

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const miniQuestions = useMemo(() => {
    if (!lesson) return [];
    return createWorkout(lesson.mode, 'easy', 3, mulberry32(hashString(`lesson:${lesson.id}`)));
  }, [lesson]);

  if (!lesson) {
    return (
      <Screen title={t('learn.title')} onBack={pop}>
        <Card>
          <text style={{ fontSize: '14px', color: theme.muted }}>{t('progress.noData')}</text>
        </Card>
      </Screen>
    );
  }

  const done = Boolean(profile.lessons[lesson.id]);

  const markComplete = () => {
    'background only';
    tapFeedback();
    if (done) {
      showToast(t('toast.alreadyUnlocked'));
      return;
    }
    completeLesson(lesson.id);
    showToast(t('learn.completedToast'));
  };

  const practise = () => {
    'background only';
    tapFeedback();
    push({ name: 'config', mode: lesson.mode });
  };

  return (
    <Screen
      title={lesson.title}
      subtitle={`${t(LESSON_GROUP_LABEL_KEYS[lesson.group])} · ${lesson.minutes} ${t('common.minutes')}`}
      onBack={pop}
      trailing={
        done ? (
          <view
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '5px',
              paddingLeft: '10px',
              paddingRight: '10px',
              paddingTop: '6px',
              paddingBottom: '6px',
              borderRadius: '12px',
              backgroundColor: `${theme.success}1F`,
            }}
          >
            <Icon name="check" size={14} color={theme.success} />
            <text style={{ fontSize: '12px', fontWeight: '800', color: theme.success }}>
              {t('learn.completed')}
            </text>
          </view>
        ) : undefined
      }
    >
      {/* explanation */}
      <SectionHeader title={t('learn.explanation')} />
      <Card>
        <text style={{ fontSize: '14.5px', color: theme.text, lineHeight: '23px' }}>
          {lesson.explanation}
        </text>
      </Card>

      {/* worked examples */}
      <SectionHeader title={t('learn.examples')} />
      <Card style={{ gap: '14px' }}>
        {lesson.examples.map((example) => (
          <view key={example.prompt} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <text style={{ fontSize: '17px', fontWeight: '800', color: theme.text }}>
              {example.prompt}
            </text>
            <text style={{ fontSize: '13.5px', color: theme.muted, lineHeight: '20px' }}>
              {example.work}
            </text>
            <view
              style={{
                alignSelf: 'flex-start',
                paddingLeft: '10px',
                paddingRight: '10px',
                paddingTop: '5px',
                paddingBottom: '5px',
                borderRadius: '10px',
                backgroundColor: `${theme.primary}16`,
                marginTop: '3px',
              }}
            >
              <text style={{ fontSize: '14.5px', fontWeight: '800', color: theme.primary }}>
                {`= ${example.answer}`}
              </text>
            </view>
          </view>
        ))}
      </Card>

      {/* steps */}
      <SectionHeader title={t('learn.steps')} />
      <Card style={{ gap: '12px' }}>
        {lesson.steps.map((step, stepIndex) => (
          <view key={step} style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start' }}>
            <view
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '12px',
                backgroundColor: `${theme.primary}1A`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '10px',
                marginTop: '1px',
              }}
            >
              <text style={{ fontSize: '12px', fontWeight: '800', color: theme.primary }}>
                {`${stepIndex + 1}`}
              </text>
            </view>
            <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '14px', color: theme.text, lineHeight: '21px' }}>
              {step}
            </text>
          </view>
        ))}
      </Card>

      {/* quick practice questions */}
      <SectionHeader title={t('learn.practice')} />
      <Card style={{ gap: '14px' }}>
        {miniQuestions.map((q, qi) => {
          const expected = q.answerLabel ?? formatAnswer(q.answer);
          const isShown = Boolean(revealed[qi]);
          const choices = q.choices ?? buildQuickChoices(q.answer, expected, qi);
          const picked = answers[qi];
          return (
            <view key={q.key} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {qi > 0 ? <view style={{ height: '1px', backgroundColor: theme.hairline }} /> : null}
              <text style={{ fontSize: '16px', fontWeight: '800', color: theme.text, marginTop: qi > 0 ? '4px' : 0 }}>
                {`${qi + 1}. ${q.prompt}`}
              </text>
              <view style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '8px' }}>
                {choices.map((choice) => {
                  const chosen = picked === choice;
                  const isCorrect = choice === expected;
                  const bg =
                    isShown && isCorrect
                      ? theme.successSoft
                      : isShown && chosen && !isCorrect
                        ? theme.errorSoft
                        : theme.inset;
                  const fg =
                    isShown && isCorrect
                      ? theme.success
                      : isShown && chosen && !isCorrect
                        ? theme.error
                        : theme.text;
                  return (
                    <view
                      key={choice}
                      bindtap={() => {
                        tapFeedback();
                        setAnswers((prev) => ({ ...prev, [qi]: choice }));
                        setRevealed((prev) => ({ ...prev, [qi]: true }));
                      }}
                      className={
                        isShown && chosen
                          ? isCorrect
                            ? 'aru-pressable mb-ans-correct'
                            : 'aru-pressable mb-ans-wrong'
                          : 'aru-pressable'
                      }
                      style={{
                        paddingLeft: '14px',
                        paddingRight: '14px',
                        height: '38px',
                        borderRadius: '14px',
                        backgroundColor: bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <text style={{ fontSize: '14px', fontWeight: '700', color: fg }}>{choice}</text>
                    </view>
                  );
                })}
              </view>
              {isShown && q.explanation ? (
                <text style={{ fontSize: '12.5px', color: theme.muted, lineHeight: '18px' }}>
                  {q.explanation}
                </text>
              ) : null}
            </view>
          );
        })}
      </Card>

      {/* actions */}
      <view style={{ marginTop: '22px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <Button label={t('learn.practiceStart')} onPress={practise} icon="play" size="lg" />
        <Button
          label={done ? t('learn.completed') : t('learn.markComplete')}
          onPress={markComplete}
          variant={done ? 'secondary' : 'primary'}
          icon="check"
        />
      </view>

      <view style={{ height: '16px' }} />
    </Screen>
  );
}

function buildQuickChoices(answer: number, expected: string, seedOffset: number): string[] {
  if (expected.includes('/')) {
    const [n, d] = expected.split('/').map(Number);
    const candidates = [expected, `${n + 1}/${d}`, `${Math.max(1, n - 1)}/${d}`, `${n}/${d + 1}`];
    return Array.from(new Set(candidates)).slice(0, 4).sort();
  }
  const base = Number.isFinite(answer) ? answer : 0;
  const deltas = seedOffset % 2 === 0 ? [0, 2, -2, 5] : [0, -1, 3, 6];
  const values = deltas.map((d) => formatAnswer(base + d));
  return Array.from(new Set(values)).sort((a, b) => Number(a) - Number(b));
}
