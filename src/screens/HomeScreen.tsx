import { Screen, Card, SectionHeader, StatTile, Button, Ring, ProgressBar, EmptyState } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import { MathBoltLogo } from '../components/MathBoltLogo.js';
import { AchievementBadge, BADGE_PALETTES } from '../components/AchievementBadge.js';
import { RankBadge } from '../components/RankBadge.js';
import { WeeklyBarChart } from '../components/Charts.js';
import { useApp } from '../app/providers/AppStore.js';
import { ACHIEVEMENTS } from '../services/scoring/achievements.js';
import { rankFromXp } from '../services/scoring/ranks.js';
import { dailySeries, recentSessions, weekdayLabelKey } from '../services/analytics/selectors.js';
import { dayPart, daysBetween, todayKey } from '../utils/date.js';
import { chunkRows, useViewport } from '../utils/viewport.js';
import { getMode } from '../features/modes.js';
import { LESSONS } from '../app/data/lessons.js';
import type { ModeId } from '../features/types.js';
import type { MessageKey } from '../services/localization/index.js';

const QUICK_MODES: ModeId[] = ['addition', 'subtraction', 'multiplication', 'division'];
const DAILY_GOAL_QUESTIONS = 20;

/** Landing screen: hero workout, level, daily challenge, quick modes, stats, activity. */
export function HomeScreen() {
  const { t, theme, profile, settings, push, setTab, startWorkout, showToast, tapFeedback } = useApp();
  const vp = useViewport();

  const today = todayKey();
  const day = dayPart();
  const rankInfo = rankFromXp(profile.xp);
  const rankLabel = t(`rank.${rankInfo.rank.id}` as MessageKey);
  const overallAccuracy =
    profile.totalQuestions > 0
      ? Math.round((profile.totalCorrect / profile.totalQuestions) * 100)
      : 0;
  const avgMs = profile.totalQuestions > 0 ? Math.round(profile.totalMs / profile.totalQuestions) : 0;

  const week = dailySeries(profile, 7);
  const weekLabels = week.map((point) => t(weekdayLabelKey(point.weekday)));
  const challengeDoneToday = profile.lastChallengeDay === today;
  const todayRecord = profile.daily[today];
  const todayQuestions = todayRecord?.count ?? 0;
  const dailyGoalPercent = Math.min(100, Math.round((todayQuestions / DAILY_GOAL_QUESTIONS) * 100));

  const nextLesson = LESSONS.find((lesson) => !profile.lessons[lesson.id]) ?? LESSONS[0];

  const startDailyWorkout = () => {
    'background only';
    tapFeedback();
    startWorkout({
      config: {
        mode: 'mixed',
        difficulty: settings.defaultDifficulty,
        count: settings.defaultCount,
        timed: settings.defaultTimed,
        seconds: settings.defaultSeconds,
        keypad: settings.defaultKeypad,
        retryIncorrect: false,
        showAnswers: true,
      },
    });
  };

  const startChallenge = () => {
    'background only';
    tapFeedback();
    startWorkout({
      config: {
        mode: 'challenge',
        difficulty: settings.defaultDifficulty,
        count: 10,
        timed: true,
        seconds: 180,
        keypad: settings.defaultKeypad,
        retryIncorrect: false,
        showAnswers: true,
      },
      challengeDate: today,
    });
  };

  const quickStart = (mode: ModeId) => {
    'background only';
    tapFeedback();
    push({ name: 'config', mode });
  };

  const orderedAchievements = ACHIEVEMENTS.slice().sort((a, b) => {
    const ua = profile.achievements[a.id] ? 1 : 0;
    const ub = profile.achievements[b.id] ? 1 : 0;
    return ub - ua;
  });
  const unlockedCount = orderedAchievements.filter((a) => Boolean(profile.achievements[a.id])).length;
  const badgeCols = vp.isTablet ? 8 : vp.compactWidth ? 3 : 4;
  const badgeRows = chunkRows(orderedAchievements, badgeCols);

  const recent = recentSessions(profile, 3);
  const quickRows = chunkRows(QUICK_MODES, vp.isTablet ? 4 : 2);
  const statItems = [
    { key: 'questions', label: t('home.stats.questions'), value: `${profile.totalQuestions}`, icon: 'check', accent: theme.primary },
    { key: 'accuracy', label: t('home.stats.accuracy'), value: `${overallAccuracy}%`, icon: 'target', accent: theme.success },
    {
      key: 'streak',
      label: t('home.stats.streak'),
      value: `${profile.streak.current}`,
      suffix: ` ${t('home.streak.unit')}`,
      icon: 'flame',
      accent: theme.warning,
    },
    {
      key: 'speed',
      label: t('home.stats.speed'),
      value: avgMs > 0 ? `${(avgMs / 1000).toFixed(1)}s` : '—',
      icon: 'bolt',
      accent: theme.primarySoft,
    },
  ];
  const statRows = chunkRows(statItems, vp.isTablet ? 4 : 2);

  return (
    <Screen
      eyebrow="MATHBOLT"
      title={t(`home.greeting.${day}` as MessageKey)}
      subtitle={t('home.subtitle')}
      leading={
        <MathBoltLogo
          size={vp.compactWidth ? 46 : 52}
          interactive
          onZap={() => showToast('MathBolt ⚡')}
        />
      }
      trailing={
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          <view
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '5px',
              paddingLeft: '11px',
              paddingRight: '11px',
              height: '38px',
              borderRadius: '19px',
              backgroundColor: theme.glassSurface,
              backgroundImage: theme.glassGradient,
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: theme.glassBorder,
              boxShadow: theme.shadowUp,
            }}
          >
            <Icon name="flame" size={16} color={theme.warning} />
            <text style={{ fontSize: '14px', fontWeight: '800', color: theme.text }}>
              {`${profile.streak.current}`}
            </text>
          </view>
          <view
            bindtap={() => {
              tapFeedback();
              setTab('progress');
            }}
            className="aru-pressable"
            style={{
              height: '38px',
              paddingLeft: '8px',
              paddingRight: '11px',
              borderRadius: '19px',
              backgroundColor: theme.glassSurface,
              backgroundImage: theme.glassGradient,
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: `${rankInfo.rank.color}55`,
              boxShadow: theme.shadowUp,
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <RankBadge id={rankInfo.rank.id} size={24} />
            <text style={{ fontSize: '12.5px', fontWeight: '800', color: theme.text }}>
              {rankLabel}
            </text>
          </view>
        </view>
      }
    >
      {/* hero workout card */}
      <view
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '26px',
          padding: vp.compactWidth ? '18px' : '22px',
          backgroundColor: theme.primary,
          backgroundImage: `linear-gradient(140deg, ${theme.primarySoft} 0%, ${theme.primary} 48%, ${theme.primaryDeep} 100%)`,
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'rgba(255, 255, 255, 0.38)',
          boxShadow: `0 18px 34px ${theme.primary}4D`,
          marginBottom: '14px',
        }}
      >
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column', paddingRight: '12px' }}>
            <text style={{ fontSize: '21px', fontWeight: '800', color: '#FFFFFF' }}>
              {t('home.hero.title')}
            </text>
            <text style={{ fontSize: '13.5px', color: 'rgba(255, 255, 255, 0.85)', marginTop: '4px' }}>
              {t('home.hero.subtitle')}
            </text>
          </view>
          <view
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '24px',
              backgroundColor: 'rgba(255, 255, 255, 0.20)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="bolt" size={24} color="#FFFFFF" />
          </view>
        </view>

        {/* daily workout progress */}
        <view style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <view style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
            <text style={{ fontSize: '12px', fontWeight: '600', color: 'rgba(255, 255, 255, 0.88)' }}>
              {`${todayQuestions}/${DAILY_GOAL_QUESTIONS} ${t('common.questions')}`}
            </text>
            <text style={{ fontSize: '12px', fontWeight: '700', color: '#FFFFFF' }}>
              {`${dailyGoalPercent}%`}
            </text>
          </view>
          <ProgressBar
            percent={dailyGoalPercent}
            height={7}
            track="rgba(255, 255, 255, 0.24)"
            color="#FFFFFF"
          />
        </view>

        <view
          bindtap={startDailyWorkout}
          className="aru-pressable"
          style={{
            marginTop: '16px',
            height: '48px',
            borderRadius: '24px',
            backgroundColor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 6px 16px rgba(0, 0, 0, 0.16)',
          }}
        >
          <Icon name="play" size={16} color={theme.primaryDeep} />
          <text style={{ fontSize: '15.5px', fontWeight: '800', color: theme.primaryDeep }}>
            {t('home.hero.start')}
          </text>
        </view>
      </view>

      {/* competitive rank */}
      <Card
        onPress={() => setTab('progress')}
        style={{ flexDirection: 'row', alignItems: 'center' }}
      >
        <Ring percent={rankInfo.percent} size={86} thickness={8} color={rankInfo.rank.color}>
          <RankBadge id={rankInfo.rank.id} size={50} />
        </Ring>
        <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', marginLeft: '16px', display: 'flex', flexDirection: 'column' }}>
          <text style={{ fontSize: '11px', fontWeight: '800', color: rankInfo.rank.color, letterSpacing: '0.5px' }}>
            {`${t('rank.current').toUpperCase()} · #${rankInfo.rank.tierLabel}`}
          </text>
          <text style={{ fontSize: '18px', fontWeight: '800', color: theme.text, marginTop: '1px' }}>
            {rankLabel}
          </text>
          <text style={{ fontSize: '12.5px', color: theme.muted, marginTop: '2px' }}>
            {rankInfo.nextRank
              ? t('rank.nextIn', {
                  xp: rankInfo.toNext.toLocaleString('en-US'),
                  rank: t(`rank.${rankInfo.nextRank.id}` as MessageKey),
                })
              : t('rank.maxReached')}
          </text>
          <view style={{ marginTop: '10px' }}>
            <ProgressBar percent={rankInfo.percent} height={7} color={rankInfo.rank.color} />
          </view>
        </view>
        <view
          style={{
            marginLeft: '12px',
            paddingLeft: '10px',
            paddingRight: '10px',
            paddingTop: '6px',
            paddingBottom: '6px',
            borderRadius: '12px',
            backgroundColor: `${rankInfo.rank.color}1C`,
          }}
        >
          <text style={{ fontSize: '12.5px', fontWeight: '800', color: rankInfo.rank.color }}>
            {`${profile.xp.toLocaleString('en-US')} ${t('xp.label')}`}
          </text>
        </view>
      </Card>

      {/* daily challenge */}
      <Card
        onPress={startChallenge}
        style={{
          marginTop: '14px',
          backgroundColor: theme.name === 'dark' ? `${theme.primary}1F` : `${theme.primary}0F`,
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: `${theme.primary}33`,
        }}
      >
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
          <view
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '23px',
              backgroundColor: `${theme.primary}26`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '12px',
            }}
          >
            <Icon name="bolt" size={22} color={theme.primary} />
          </view>
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
            <text style={{ fontSize: '15.5px', fontWeight: '800', color: theme.text }}>
              {t('home.dailyChallenge')}
            </text>
            <text style={{ fontSize: '12.5px', color: theme.muted, marginTop: '2px' }}>
              {challengeDoneToday
                ? t('home.challenge.score', { score: todayRecord?.score ?? 0 })
                : t('home.challenge.subtitle')}
            </text>
          </view>
          <view
            style={{
              paddingLeft: '12px',
              paddingRight: '12px',
              paddingTop: '7px',
              paddingBottom: '7px',
              borderRadius: '14px',
              backgroundColor: challengeDoneToday ? theme.success : theme.primary,
            }}
          >
            <text style={{ fontSize: '12.5px', fontWeight: '800', color: '#FFFFFF' }}>
              {challengeDoneToday ? t('home.challenge.done') : t('home.challenge.start')}
            </text>
          </view>
        </view>
        {profile.challengeStreak > 0 ? (
          <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
            <Icon name="trophy" size={14} color={theme.warning} />
            <text style={{ fontSize: '12px', color: theme.muted }}>
              {`${profile.challengeStreak} · ${t('home.streak.unit')}`}
            </text>
          </view>
        ) : null}
      </Card>

      {/* quick practice */}
      <SectionHeader
        title={t('home.quickPractice')}
        actionLabel={t('common.viewAll')}
        onAction={() => setTab('practice')}
      />
      <view style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {quickRows.map((row, rowIndex) => (
          <view
            key={`quick-row-${rowIndex}`}
            style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '10px' }}
          >
            {row.map((mode) => {
              const meta = getMode(mode);
              return (
                <Card
                  key={mode}
                  onPress={() => quickStart(mode)}
                  style={{
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: '0px',
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingLeft: '14px',
                    paddingRight: '14px',
                    paddingTop: '12px',
                    paddingBottom: '12px',
                    borderRadius: '20px',
                  }}
                >
                  <view
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '15px',
                      backgroundColor: `${theme.primary}18`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '9px',
                    }}
                  >
                    <Icon name={meta.icon} size={15} color={theme.primary} />
                  </view>
                  <text
                    style={{
                      flexGrow: 1,
                      flexShrink: 1,
                      flexBasis: '0px',
                      fontSize: vp.compactWidth ? '13px' : '13.5px',
                      fontWeight: '700',
                      color: theme.text,
                    }}
                  >
                    {t(meta.labelKey as MessageKey)}
                  </text>
                </Card>
              );
            })}
          </view>
        ))}
      </view>

      {/* continue learning */}
      {nextLesson ? (
        <view>
          <SectionHeader
            title={t('home.continueLearning')}
            actionLabel={t('common.viewAll')}
            onAction={() => setTab('learn')}
          />
          <Card
            onPress={() => push({ name: 'lesson', id: nextLesson.id })}
            style={{ flexDirection: 'row', alignItems: 'center', padding: '14px' }}
          >
            <view
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '21px',
                backgroundColor: `${theme.primary}18`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '12px',
              }}
            >
              <Icon name={nextLesson.icon} size={20} color={theme.primary} />
            </view>
            <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
              <text style={{ fontSize: '15px', fontWeight: '700', color: theme.text }}>
                {nextLesson.title}
              </text>
              <text style={{ fontSize: '12px', color: theme.muted, marginTop: '2px' }}>
                {`${nextLesson.minutes} ${t('common.minutes')} · ${
                  profile.lessons[nextLesson.id] ? t('learn.completed') : t('learn.start')
                }`}
              </text>
            </view>
            <Icon name="chevronRight" size={18} color={theme.muted} />
          </Card>
        </view>
      ) : null}

      {/* numbers */}
      <SectionHeader title={t('home.stats.title')} />
      <view style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {statRows.map((row, rowIndex) => (
          <view
            key={`stat-row-${rowIndex}`}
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

      {/* weekly activity */}
      <SectionHeader title={t('home.weeklyActivity')} />
      <Card style={{ alignItems: 'center', paddingTop: '16px', paddingBottom: '16px' }}>
        {profile.totalQuestions > 0 ? (
          <WeeklyBarChart
            labels={weekLabels}
            data={week.map((p) => p.questions)}
            highlightIndex={week.length - 1}
          />
        ) : (
          <text
            style={{
              fontSize: '13px',
              color: theme.muted,
              paddingTop: '24px',
              paddingBottom: '24px',
            }}
          >
            {t('chart.noActivity')}
          </text>
        )}
      </Card>

      {/* achievements */}
      <SectionHeader
        title={`${t('home.achievements')} · ${unlockedCount}/${ACHIEVEMENTS.length}`}
        actionLabel={t('common.viewAll')}
        onAction={() => setTab('progress')}
      />
      <Card style={{ padding: vp.compactWidth ? '12px' : '14px', gap: '12px' }}>
        {badgeRows.map((row, rowIndex) => (
          <view
            key={`home-badge-row-${rowIndex}`}
            style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '8px' }}
          >
            {row.map((ach) => {
              const isUnlocked = Boolean(profile.achievements[ach.id]);
              const palette = BADGE_PALETTES[ach.id];
              return (
                <view
                  key={ach.id}
                  bindtap={() => {
                    tapFeedback();
                    setTab('progress');
                  }}
                  className="aru-pressable"
                  style={{
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: '0px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                    paddingLeft: '4px',
                    paddingRight: '4px',
                    borderRadius: '16px',
                    backgroundColor: isUnlocked ? `${palette?.glow ?? theme.primary}14` : theme.inset,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: isUnlocked ? `${palette?.glow ?? theme.primary}44` : theme.insetBorder,
                    boxShadow: isUnlocked ? theme.shadowUp : 'none',
                  }}
                >
                  <AchievementBadge
                    id={ach.id}
                    unlocked={isUnlocked}
                    size={vp.compactWidth ? 42 : 46}
                  />
                  <text
                    style={{
                      fontSize: '10.5px',
                      color: isUnlocked ? theme.text : theme.muted,
                      marginTop: '6px',
                      textAlign: 'center',
                      fontWeight: isUnlocked ? '700' : '600',
                    }}
                  >
                    {t(`achievements.${ach.id}` as MessageKey)}
                  </text>
                </view>
              );
            })}
            {Array.from({ length: badgeCols - row.length }).map((_, emptyIndex) => (
              <view
                key={`home-badge-pad-${emptyIndex}`}
                style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}
              />
            ))}
          </view>
        ))}
      </Card>

      {/* recent */}
      <SectionHeader title={t('home.recent')} />
      {recent.length === 0 ? (
        <EmptyState
          icon="zap"
          title={t('home.noSessions')}
          body={t('home.noSessionsBody')}
          actionLabel={t('home.hero.start')}
          onAction={() => setTab('practice')}
        />
      ) : (
        <Card style={{ paddingTop: '6px', paddingBottom: '6px' }}>
          {recent.map((session, sessionIndex) => {
            const offset = daysBetween(session.day, today);
            const whenLabel =
              offset === 0
                ? t('common.today')
                : offset === 1
                  ? t('common.yesterday')
                  : session.day;
            return (
              <view key={session.id}>
                {sessionIndex > 0 ? (
                  <view style={{ height: '1px', backgroundColor: theme.hairline }} />
                ) : null}
                <view
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    minHeight: '56px',
                    paddingTop: '8px',
                    paddingBottom: '8px',
                  }}
                >
                  <view
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '17px',
                      backgroundColor: `${theme.primary}14`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '12px',
                    }}
                  >
                    <Icon name={getMode(session.mode).icon} size={16} color={theme.primary} />
                  </view>
                  <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
                    <text style={{ fontSize: '14.5px', fontWeight: '700', color: theme.text }}>
                      {t(getMode(session.mode).labelKey as MessageKey)}
                    </text>
                    <text style={{ fontSize: '12px', color: theme.muted, marginTop: '2px' }}>
                      {`${whenLabel} · ${session.correct}/${session.count} · +${session.xp} ${t('xp.label')}`}
                    </text>
                  </view>
                  <text
                    style={{
                      fontSize: '15px',
                      fontWeight: '800',
                      color:
                        session.accuracy >= 80
                          ? theme.success
                          : session.accuracy >= 50
                            ? theme.primary
                            : theme.error,
                    }}
                  >
                    {`${session.accuracy}%`}
                  </text>
                </view>
              </view>
            );
          })}
        </Card>
      )}

      {recent.length > 0 ? (
        <view style={{ marginTop: '16px' }}>
          <Button
            label={t('home.hero.start')}
            onPress={() => quickStart('mixed')}
            icon="play"
            size="lg"
          />
        </view>
      ) : null}
    </Screen>
  );
}
