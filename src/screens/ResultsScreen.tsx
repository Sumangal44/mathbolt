import { Screen, Card, SectionHeader, StatTile, Button, Ring, EmptyState } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import { AchievementBadge } from '../components/AchievementBadge.js';
import { RankBadge } from '../components/RankBadge.js';
import { useApp } from '../app/providers/AppStore.js';
import { getMode } from '../features/modes.js';
import { getRankById, type RankId } from '../services/scoring/ranks.js';
import { chunkRows, useViewport } from '../utils/viewport.js';
import type { MessageKey } from '../services/localization/index.js';

function messageKeyFor(accuracy: number): MessageKey {
  if (accuracy >= 100) return 'results.perfect';
  if (accuracy >= 85) return 'results.great';
  if (accuracy >= 65) return 'results.good';
  return 'results.keepGoing';
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
}

function formatMs(ms: number): string {
  if (ms <= 0) return '—';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

/** Score, accuracy, XP, achievements and the follow-up actions. */
export function ResultsScreen() {
  const { results, theme, t, setTab, startWorkout, tapFeedback } = useApp();
  const vp = useViewport();

  if (!results) {
    return (
      <Screen title={t('results.title')}>
        <EmptyState
          icon="trophy"
          title={t('toast.needWorkout')}
          body={t('home.noSessionsBody')}
          actionLabel={t('home.hero.start')}
          onAction={() => setTab('practice')}
        />
      </Screen>
    );
  }

  const { summary, retryQuestions } = results;
  const config = summary.config;
  const meta = getMode(config.mode);
  const modeLabel = t(meta.labelKey as MessageKey);
  const missed = summary.records.filter((r) => !r.correct);
  const showAnswers = config.showAnswers && missed.length > 0;
  const promotedRank = summary.rankedUp && summary.newRankId
    ? getRankById(summary.newRankId as RankId)
    : null;

  const share = () => {
    'background only';
    const text = t('results.shareText', {
      score: summary.score,
      accuracy: summary.accuracy,
      mode: modeLabel,
    });
    try {
      NativeModules.MathApp.shareText(text);
    } catch {
      // Share sheet unavailable.
    }
  };

  const tryAgain = () => {
    'background only';
    tapFeedback();
    startWorkout({ config, challengeDate: summary.challengeDate });
  };

  const practiceIncorrect = () => {
    'background only';
    tapFeedback();
    if (!retryQuestions || retryQuestions.length === 0) return;
    startWorkout({
      config: { ...config, count: retryQuestions.length, retryIncorrect: false },
      questions: retryQuestions,
      challengeDate: summary.challengeDate,
    });
  };

  const goHome = () => {
    'background only';
    tapFeedback();
    setTab('home');
  };

  return (
    <Screen title={t('results.title')} subtitle={`${modeLabel} · ${t(difficultyKey(config.difficulty))}`}>
      {/* rank-up celebration */}
      {promotedRank ? (
        <Card
          style={{
            marginBottom: '14px',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '14px',
            borderWidth: '1.5px',
            borderColor: `${promotedRank.color}88`,
            boxShadow: `0 12px 26px ${promotedRank.color}38`,
          }}
        >
          <view className="mb-zap-pop">
            <RankBadge id={promotedRank.id} size={64} />
          </view>
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
            <text style={{ fontSize: '12px', fontWeight: '800', color: promotedRank.color, letterSpacing: '0.5px' }}>
              {`${t('rank.rankUp').toUpperCase()} · #${promotedRank.tierLabel}`}
            </text>
            <text style={{ fontSize: '18px', fontWeight: '800', color: theme.text, marginTop: '2px' }}>
              {t('rank.promoted', { rank: t(`rank.${promotedRank.id}` as MessageKey) })}
            </text>
          </view>
        </Card>
      ) : null}

      {/* headline */}
      <Card style={{ alignItems: 'center', paddingTop: '26px', paddingBottom: '26px' }}>
        <Ring percent={summary.accuracy} size={158} thickness={14}>
          <text style={{ fontSize: '36px', fontWeight: '800', color: theme.text }}>
            {`${summary.accuracy}%`}
          </text>
          <text style={{ fontSize: '12.5px', color: theme.muted, marginTop: '2px' }}>
            {t('results.accuracy')}
          </text>
        </Ring>
        <text
          style={{
            fontSize: '17px',
            fontWeight: '800',
            color: summary.accuracy >= 85 ? theme.success : theme.primary,
            marginTop: '16px',
            textAlign: 'center',
          }}
        >
          {summary.endedOnMistake ? t('workout.streakEnded') : t(messageKeyFor(summary.accuracy))}
        </text>
        {summary.personalBest ? (
          <view
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '7px',
              marginTop: '12px',
              paddingLeft: '14px',
              paddingRight: '14px',
              paddingTop: '8px',
              paddingBottom: '8px',
              borderRadius: '14px',
              backgroundColor: `${theme.warning}22`,
            }}
          >
            <Icon name="trophy" size={16} color={theme.warning} />
            <text style={{ fontSize: '13.5px', fontWeight: '800', color: theme.warning }}>
              {t('results.personalBest')}
            </text>
          </view>
        ) : null}
        {summary.personalBest && summary.previousBestAccuracy > 0 ? (
          <text style={{ fontSize: '12.5px', color: theme.muted, marginTop: '8px' }}>
            {t('results.beatPrevious', {
              value: Math.max(1, summary.accuracy - summary.previousBestAccuracy),
            })}
          </text>
        ) : null}
      </Card>

      {/* improvement over previous attempt */}
      <Card style={{ marginTop: '14px', flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
        <view
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '19px',
            backgroundColor: `${theme.primary}1A`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="bolt" size={18} color={theme.primary} />
        </view>
        <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
          <text style={{ fontSize: '13px', fontWeight: '700', color: theme.text }}>
            {t('results.improvement')}
          </text>
          <text style={{ fontSize: '12.5px', color: theme.muted, marginTop: '2px' }}>
            {summary.previousAttemptAccuracy === undefined
              ? t('results.firstInMode')
              : summary.accuracy > summary.previousAttemptAccuracy
                ? t('results.betterAcc', { value: summary.accuracy - summary.previousAttemptAccuracy })
                : summary.previousAttemptAvgMs && summary.averageMs < summary.previousAttemptAvgMs
                  ? t('results.fasterAvg', {
                      value: formatMs(summary.previousAttemptAvgMs - summary.averageMs),
                    })
                  : t('results.sameOrSlower', {
                      value: summary.accuracy,
                      prev: summary.previousAttemptAccuracy,
                    })}
          </text>
        </view>
      </Card>

      {/* stats */}
      <view style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
        {chunkRows(
          [
            { key: 'attempted', label: t('results.attempted'), value: `${summary.records.length}`, icon: 'grid', accent: theme.primary },
            { key: 'correct', label: t('results.correct'), value: `${summary.correct}`, suffix: `/${summary.records.length}`, icon: 'check', accent: theme.success },
            { key: 'incorrect', label: t('results.incorrect'), value: `${summary.incorrect}`, icon: 'close', accent: theme.error },
            { key: 'accuracy', label: t('results.accuracy'), value: `${summary.accuracy}%`, icon: 'target', accent: theme.primary },
            { key: 'qpm', label: t('results.qpm'), value: `${summary.questionsPerMinute}`, icon: 'bolt', accent: theme.primarySoft },
            { key: 'avgTime', label: t('results.avgTime'), value: formatMs(summary.averageMs), icon: 'clock', accent: theme.primary },
            { key: 'fastest', label: t('results.fastestCorrect'), value: formatMs(summary.fastestCorrectMs), icon: 'zap', accent: theme.warning },
            { key: 'xp', label: t('results.xp'), value: `+${summary.xp}`, suffix: ` · ${formatDuration(summary.totalMs)}`, icon: 'star', accent: theme.primary },
          ],
          vp.isTablet ? 4 : 2,
        ).map((row, rowIndex) => (
          <view
            key={`res-stat-row-${rowIndex}`}
            style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '10px' }}
          >
            {row.map((item) => (
              <StatTile
                key={item.key}
                label={item.label}
                value={item.value}
                suffix={item.suffix}
                icon={item.icon}
                accent={item.accent}
              />
            ))}
          </view>
        ))}
      </view>

      {/* achievements */}
      {summary.newAchievements.length > 0 ? (
        <view style={{ display: 'flex', flexDirection: 'column' }}>
          <SectionHeader title={t('results.newAchievements')} />
          <Card style={{ gap: '10px' }}>
            {summary.newAchievements.map((id) => (
              <view
                key={id}
                style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px' }}
              >
                <AchievementBadge id={id} unlocked size={44} />
                <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
                  <text style={{ fontSize: '14px', fontWeight: '700', color: theme.text }}>
                    {t(`achievements.${id}` as MessageKey)}
                  </text>
                  <text style={{ fontSize: '12px', color: theme.muted }}>
                    {t(`achievements.${id}.desc` as MessageKey)}
                  </text>
                </view>
              </view>
            ))}
          </Card>
        </view>
      ) : null}

      {/* missed questions */}
      {showAnswers ? (
        <view style={{ display: 'flex', flexDirection: 'column' }}>
          <SectionHeader title={`${t('results.incorrect')} · ${missed.length}`} />
          <Card style={{ gap: '12px' }}>
            {missed.slice(0, 12).map((record, recordIndex) => (
              <view
                key={`${record.questionKey}-${recordIndex}`}
                style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}
              >
                <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
                  <text style={{ fontSize: '14.5px', fontWeight: '700', color: theme.text }}>
                    {record.prompt}
                  </text>
                  <text style={{ fontSize: '12.5px', color: theme.muted, marginTop: '2px' }}>
                    {`${t('workout.incorrect')}: ${record.given || '—'}`}
                  </text>
                </view>
                <view
                  style={{
                    paddingLeft: '10px',
                    paddingRight: '10px',
                    paddingTop: '5px',
                    paddingBottom: '5px',
                    borderRadius: '10px',
                    backgroundColor: `${theme.success}1F`,
                  }}
                >
                  <text style={{ fontSize: '14px', fontWeight: '800', color: theme.success }}>
                    {record.expected}
                  </text>
                </view>
              </view>
            ))}
            {missed.length > 12 ? (
              <text style={{ fontSize: '12.5px', color: theme.muted }}>
                {`+${missed.length - 12}`}
              </text>
            ) : null}
          </Card>
        </view>
      ) : null}

      {/* actions */}
      <view style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <Button label={t('results.tryAgain')} onPress={tryAgain} icon="refresh" size="lg" />
        {retryQuestions && retryQuestions.length > 0 ? (
          <Button
            label={t('results.practiceIncorrect', { count: retryQuestions.length })}
            onPress={practiceIncorrect}
            variant="secondary"
            icon="target"
          />
        ) : null}
        <view style={{ display: 'flex', flexDirection: 'row', gap: '10px' }}>
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}>
            <Button label={t('results.share')} onPress={share} variant="secondary" icon="share" />
          </view>
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}>
            <Button label={t('results.home')} onPress={goHome} variant="ghost" icon="home" />
          </view>
        </view>
      </view>
    </Screen>
  );
}

function difficultyKey(difficulty: string): MessageKey {
  return `difficulty.${difficulty}` as MessageKey;
}
