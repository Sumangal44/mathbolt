import { useState } from '@lynx-js/react';
import { Screen, Card, SectionHeader, StatTile, EmptyState, SegmentedControl, ProgressBar, Ring } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import { AchievementBadge, BADGE_PALETTES } from '../components/AchievementBadge.js';
import { RankBadge } from '../components/RankBadge.js';
import {
  WeeklyLineChart,
  AccuracyBars,
  ActivityHeatmap,
  MasteryBars,
} from '../components/Charts.js';
import { useApp } from '../app/providers/AppStore.js';
import { ACHIEVEMENTS } from '../services/scoring/achievements.js';
import {
  RANKS,
  formatRankRange,
  rankFromXp,
  weeklyAndSeasonalXp,
  weeklyLeaderboard,
} from '../services/scoring/ranks.js';
import {
  categoryAccuracy,
  dailySeries,
  difficultyAccuracy,
  masteredTableCount,
  tableMastery,
} from '../services/analytics/selectors.js';
import { lastDays } from '../utils/date.js';
import { chunkRows, useViewport } from '../utils/viewport.js';
import { getMode, isModeId } from '../features/modes.js';
import type { ModeId } from '../features/types.js';
import type { MessageKey } from '../services/localization/index.js';

type Range = 'week' | 'month';

function formatMs(ms: number): string {
  if (ms <= 0) return '—';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

/** Analytics dashboard: weekly line trend, accuracy, activity, mastery. */
export function ProgressScreen() {
  const { t, theme, profile, setTab } = useApp();
  const vp = useViewport();
  const [range, setRange] = useState<Range>('week');

  const unlockedCount = ACHIEVEMENTS.filter((a) => Boolean(profile.achievements[a.id])).length;
  const achCols = vp.isTablet ? 3 : 2;
  const achRows = chunkRows(ACHIEVEMENTS, achCols);

  const rankInfo = rankFromXp(profile.xp);
  const rankCols = vp.isTablet ? 3 : 2;
  const rankRows = chunkRows(RANKS, rankCols);
  const seasonStats = weeklyAndSeasonalXp(profile);
  const leaderboard = weeklyLeaderboard(profile, t('rank.you'));

  const rankLadderSection = (
    <view style={{ display: 'flex', flexDirection: 'column' }}>
      <SectionHeader title={t('rank.ladder')} />

      {/* current rank summary + how to earn XP */}
      <Card style={{ gap: '14px', marginBottom: '12px' }}>
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '14px' }}>
          <Ring percent={rankInfo.percent} size={88} thickness={8} color={rankInfo.rank.color}>
            <RankBadge id={rankInfo.rank.id} size={52} />
          </Ring>
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
            <text style={{ fontSize: '11.5px', fontWeight: '800', color: rankInfo.rank.color }}>
              {`${t('rank.current').toUpperCase()} · #${rankInfo.rank.tierLabel}`}
            </text>
            <text style={{ fontSize: '21px', fontWeight: '800', color: theme.text, marginTop: '1px' }}>
              {t(`rank.${rankInfo.rank.id}` as MessageKey)}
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
        </view>

        <view style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <text style={{ fontSize: '12px', fontWeight: '700', color: theme.muted }}>
            {t('rank.howToEarn')}
          </text>
          <view style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '6px' }}>
            {[
              { key: 'rank.earn.correct', icon: 'check', color: theme.success },
              { key: 'rank.earn.speed', icon: 'zap', color: theme.primary },
              { key: 'rank.earn.streak', icon: 'flame', color: theme.warning },
              { key: 'rank.earn.accuracy', icon: 'target', color: theme.accent },
            ].map((tip) => (
              <view
                key={tip.key}
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: '5px',
                  paddingLeft: '10px',
                  paddingRight: '10px',
                  paddingTop: '5px',
                  paddingBottom: '5px',
                  borderRadius: '999px',
                  backgroundColor: `${tip.color}16`,
                }}
              >
                <Icon name={tip.icon} size={12} color={tip.color} />
                <text style={{ fontSize: '11.5px', fontWeight: '700', color: theme.text }}>
                  {t(tip.key as MessageKey)}
                </text>
              </view>
            ))}
          </view>
        </view>
      </Card>

      {/* 15-tier competitive rank ladder */}
      <view style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {rankRows.map((row, rowIndex) => (
          <view
            key={`rank-row-${rowIndex}`}
            style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '10px' }}
          >
            {row.map((rank) => {
              const isCurrent = rank.id === rankInfo.rank.id;
              const isUnlocked = profile.xp >= rank.minXp;
              return (
                <Card
                  key={rank.id}
                  style={{
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: '0px',
                    padding: '12px',
                    borderRadius: '20px',
                    alignItems: 'center',
                    borderWidth: isCurrent ? '2px' : '1px',
                    borderColor: isCurrent
                      ? rank.color
                      : isUnlocked
                        ? `${rank.color}4D`
                        : theme.glassBorder,
                    boxShadow: isCurrent ? `0 10px 24px ${rank.color}36` : theme.shadowUp,
                  }}
                >
                  <view
                    style={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                    }}
                  >
                    <text style={{ fontSize: '11px', fontWeight: '800', color: rank.color }}>
                      {rank.tierLabel}
                    </text>
                    {isCurrent ? (
                      <view
                        style={{
                          paddingLeft: '7px',
                          paddingRight: '7px',
                          paddingTop: '2px',
                          paddingBottom: '2px',
                          borderRadius: '999px',
                          backgroundColor: rank.color,
                        }}
                      >
                        <text style={{ fontSize: '9.5px', fontWeight: '800', color: '#FFFFFF' }}>
                          {t('rank.you')}
                        </text>
                      </view>
                    ) : isUnlocked ? (
                      <Icon name="check" size={13} color={theme.success} />
                    ) : null}
                  </view>
                  <RankBadge id={rank.id} size={48} unlocked={isUnlocked} />
                  <text
                    style={{
                      fontSize: '13.5px',
                      fontWeight: '800',
                      color: theme.text,
                      marginTop: '8px',
                      textAlign: 'center',
                    }}
                  >
                    {t(`rank.${rank.id}` as MessageKey)}
                  </text>
                  <text
                    style={{
                      fontSize: '11px',
                      fontWeight: '600',
                      color: theme.muted,
                      marginTop: '3px',
                      textAlign: 'center',
                    }}
                  >
                    {formatRankRange(rank)}
                  </text>
                </Card>
              );
            })}
            {Array.from({ length: rankCols - row.length }).map((_, emptyIndex) => (
              <view
                key={`rank-pad-${emptyIndex}`}
                style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}
              />
            ))}
          </view>
        ))}
      </view>

      {/* weekly league + seasonal competition */}
      <SectionHeader title={`${t('rank.weeklyLeague')} · ${t('rank.seasonal')}`} />
      <Card style={{ gap: '12px' }}>
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <text style={{ fontSize: '13.5px', fontWeight: '800', color: theme.text }}>
            {`${t('rank.seasonal')} (${seasonStats.seasonLabel})`}
          </text>
          <text style={{ fontSize: '12.5px', fontWeight: '700', color: theme.primary }}>
            {t('rank.seasonTarget', {
              xp: seasonStats.seasonalXp.toLocaleString('en-US'),
              target: seasonStats.seasonTarget.toLocaleString('en-US'),
            })}
          </text>
        </view>
        <ProgressBar percent={seasonStats.seasonPercent} height={8} />

        <view style={{ height: '1px', backgroundColor: theme.hairline, marginTop: '2px', marginBottom: '2px' }} />

        <view style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {leaderboard.map((entry) => (
            <view
              key={entry.id}
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: '10px',
                paddingLeft: '10px',
                paddingRight: '12px',
                paddingTop: '8px',
                paddingBottom: '8px',
                borderRadius: '15px',
                backgroundColor: entry.isUser ? `${theme.primary}18` : theme.inset,
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: entry.isUser ? `${theme.primary}4A` : theme.insetBorder,
              }}
            >
              <text
                style={{
                  width: '22px',
                  fontSize: '13px',
                  fontWeight: '800',
                  color: entry.position <= 3 ? theme.warning : theme.muted,
                  textAlign: 'center',
                }}
              >
                {`#${entry.position}`}
              </text>
              <RankBadge id={entry.rankId} size={30} />
              <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
                <text style={{ fontSize: '13.5px', fontWeight: entry.isUser ? '800' : '700', color: theme.text }}>
                  {entry.name}
                </text>
                <text style={{ fontSize: '11px', color: theme.muted }}>
                  {t(`rank.${entry.rankId}` as MessageKey)}
                </text>
              </view>
              <text style={{ fontSize: '13px', fontWeight: '800', color: entry.isUser ? theme.primary : theme.text }}>
                {`${entry.weeklyXp.toLocaleString('en-US')} ${t('xp.label')}`}
              </text>
            </view>
          ))}
        </view>
      </Card>
    </view>
  );

  const achievementsSection = (
    <view style={{ display: 'flex', flexDirection: 'column' }}>
      <SectionHeader
        title={`${t('home.achievements')} · ${unlockedCount}/${ACHIEVEMENTS.length}`}
      />
      <view style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {achRows.map((row, rowIndex) => (
          <view
            key={`ach-row-${rowIndex}`}
            style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '10px' }}
          >
            {row.map((ach) => {
              const isUnlocked = Boolean(profile.achievements[ach.id]);
              const palette = BADGE_PALETTES[ach.id];
              return (
                <Card
                  key={ach.id}
                  style={{
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: '0px',
                    padding: '14px',
                    borderRadius: '22px',
                    alignItems: 'center',
                    borderColor: isUnlocked ? `${palette?.glow ?? theme.primary}55` : theme.glassBorder,
                  }}
                >
                  <AchievementBadge id={ach.id} unlocked={isUnlocked} size={56} />
                  <text
                    style={{
                      fontSize: '13.5px',
                      fontWeight: '800',
                      color: theme.text,
                      marginTop: '10px',
                      textAlign: 'center',
                    }}
                  >
                    {t(`achievements.${ach.id}` as MessageKey)}
                  </text>
                  <text
                    style={{
                      fontSize: '11.5px',
                      color: theme.muted,
                      marginTop: '4px',
                      textAlign: 'center',
                      lineHeight: '16px',
                    }}
                  >
                    {t(`achievements.${ach.id}.desc` as MessageKey)}
                  </text>
                  <view
                    style={{
                      marginTop: '10px',
                      paddingLeft: '10px',
                      paddingRight: '10px',
                      paddingTop: '4px',
                      paddingBottom: '4px',
                      borderRadius: '999px',
                      backgroundColor: isUnlocked
                        ? `${theme.success}1F`
                        : `${palette?.glow ?? theme.primary}16`,
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {isUnlocked ? <Icon name="check" size={12} color={theme.success} /> : null}
                    <text
                      style={{
                        fontSize: '11px',
                        fontWeight: '800',
                        color: isUnlocked ? theme.success : palette?.glow ?? theme.primary,
                      }}
                    >
                      {`+${ach.xp} ${t('xp.label')}`}
                    </text>
                  </view>
                </Card>
              );
            })}
            {Array.from({ length: achCols - row.length }).map((_, emptyIndex) => (
              <view
                key={`ach-pad-${emptyIndex}`}
                style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}
              />
            ))}
          </view>
        ))}
      </view>
    </view>
  );

  if (profile.totalSessions === 0) {
    return (
      <Screen title={t('progress.title')} subtitle={t('progress.subtitle')}>
        <EmptyState
          icon="progress"
          title={t('progress.empty.title')}
          body={t('progress.empty.body')}
          actionLabel={t('progress.empty.cta')}
          onAction={() => setTab('practice')}
        />
        {rankLadderSection}
        {achievementsSection}
        <view style={{ height: '20px' }} />
      </Screen>
    );
  }

  const series = dailySeries(profile, range === 'week' ? 7 : 30);

  // Week: one point per day. Month: six 5-day buckets.
  const chartData =
    range === 'week'
      ? series.map((point) => point.questions)
      : Array.from({ length: 6 }, (_, bucket) =>
          series.slice(bucket * 5, bucket * 5 + 5).reduce((sum, p) => sum + p.questions, 0),
        );
  const chartLabels =
    range === 'week'
      ? series.map((point) =>
          t(
            ['chart.mon', 'chart.tue', 'chart.wed', 'chart.thu', 'chart.fri', 'chart.sat', 'chart.sun'][
              point.weekday
            ] as MessageKey,
          ),
        )
      : Array.from({ length: 6 }, (_, bucket) => {
          const first = series[bucket * 5];
          if (!first) return '';
          return `${Number(first.date.slice(8, 10))}`;
        });

  const subjectRows = categoryAccuracy(profile)
    .filter((bucket) => isModeId(bucket.key))
    .slice(0, 8)
    .map((bucket) => ({
      label: t(getMode(bucket.key as ModeId).labelKey as MessageKey),
      value: bucket.accuracy,
    }));

  const difficultyRows = difficultyAccuracy(profile).map((bucket) => ({
    label: t(`difficulty.${bucket.key}` as MessageKey),
    value: bucket.accuracy,
  }));

  const heatmapDays = lastDays(84).map((date) => ({
    key: date,
    count: profile.daily[date]?.count ?? 0,
  }));

  const tables = tableMastery(profile);
  const mastered = masteredTableCount(profile);

  const overallAccuracy =
    profile.totalQuestions > 0
      ? Math.round((profile.totalCorrect / profile.totalQuestions) * 100)
      : 0;
  const overallQpm =
    profile.totalQuestions > 0 && profile.totalMs > 0
      ? Math.round((profile.totalQuestions * 600000) / profile.totalMs) / 10
      : 0;

  const statItems = [
    { key: 'sessions', label: t('progress.sessions'), value: `${profile.totalSessions}`, icon: 'calendar', accent: theme.primary },
    { key: 'solved', label: t('progress.solved'), value: `${profile.totalQuestions}`, icon: 'check', accent: theme.success },
    { key: 'correct', label: t('progress.correct'), value: `${profile.totalCorrect}`, icon: 'target', accent: theme.primary },
    {
      key: 'incorrect',
      label: t('progress.incorrect'),
      value: `${profile.totalQuestions - profile.totalCorrect}`,
      icon: 'close',
      accent: theme.error,
    },
    {
      key: 'avgTime',
      label: t('progress.avgTime'),
      value: formatMs(profile.totalQuestions > 0 ? profile.totalMs / profile.totalQuestions : 0),
      icon: 'clock',
      accent: theme.primarySoft,
    },
    { key: 'fastest', label: t('progress.fastest'), value: formatMs(profile.fastestMs), icon: 'zap', accent: theme.warning },
    { key: 'qpm', label: t('progress.qpm'), value: `${overallQpm}`, icon: 'bolt', accent: theme.primary },
    { key: 'accuracy', label: t('home.stats.accuracy'), value: `${overallAccuracy}%`, icon: 'target', accent: theme.success },
  ];
  const statRows = chunkRows(statItems, vp.isTablet ? 4 : 2);

  return (
    <Screen title={t('progress.title')} subtitle={t('progress.subtitle')}>
      {/* range switch */}
      <SegmentedControl<Range>
        value={range}
        onChange={setRange}
        options={[
          { value: 'week', label: t('progress.range.week') },
          { value: 'month', label: t('progress.range.month') },
        ]}
      />

      {/* headline stats */}
      <view style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
        {statRows.map((row, rowIndex) => (
          <view
            key={`prog-stat-row-${rowIndex}`}
            style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '10px' }}
          >
            {row.map((item) => (
              <StatTile
                key={item.key}
                label={item.label}
                value={item.value}
                icon={item.icon}
                accent={item.accent}
              />
            ))}
          </view>
        ))}
      </view>

      {/* weekly performance line chart */}
      <SectionHeader title={t('progress.chart.weekly')} />
      <Card style={{ alignItems: 'center', paddingTop: '16px', paddingBottom: '16px' }}>
        <WeeklyLineChart data={chartData} labels={chartLabels} />
      </Card>

      {/* accuracy by subject */}
      <SectionHeader title={t('progress.chart.accuracy')} />
      <Card>
        {subjectRows.length > 0 ? (
          <AccuracyBars rows={subjectRows} />
        ) : (
          <text style={{ fontSize: '13px', color: theme.muted }}>{t('progress.noData')}</text>
        )}
      </Card>

      {/* difficulty performance */}
      <SectionHeader title={t('progress.difficultyPerformance')} />
      <Card>
        {difficultyRows.length > 0 ? (
          <AccuracyBars rows={difficultyRows} />
        ) : (
          <text style={{ fontSize: '13px', color: theme.muted }}>{t('progress.noData')}</text>
        )}
        <view
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '6px',
            marginTop: '14px',
            paddingTop: '12px',
            borderTopWidth: '1px',
            borderTopStyle: 'solid',
            borderTopColor: theme.hairline,
          }}
        >
          <Icon name="target" size={14} color={theme.primary} />
          <text style={{ fontSize: '12.5px', color: theme.muted }}>
            {`${t('home.stats.accuracy')}: ${overallAccuracy}% · ${t('progress.best')} ${Math.max(
              ...difficultyRows.map((r) => r.value),
              0,
            )}%`}
          </text>
        </view>
      </Card>

      {/* activity heatmap */}
      <SectionHeader title={t('progress.chart.activity')} />
      <Card style={{ alignItems: 'center', paddingTop: '16px', paddingBottom: '16px' }}>
        <ActivityHeatmap days={heatmapDays} />
        <view style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
          <text style={{ fontSize: '11px', color: theme.muted }}>{t('chart.noActivity')}</text>
          <view style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: theme.inset }} />
          <view style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: `${theme.primary}55` }} />
          <view style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: theme.primarySoft }} />
          <view style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: theme.primary }} />
        </view>
      </Card>

      {/* table mastery */}
      <SectionHeader title={t('progress.tableMastery')} />
      <Card>
        {tables.length > 0 ? (
          <view style={{ display: 'flex', flexDirection: 'column' }}>
            <text style={{ fontSize: '13px', color: theme.muted, marginBottom: '12px' }}>
              {`${mastered} · ${t('progress.best')} 90%`}
            </text>
            <MasteryBars
              rows={tables.slice(0, 15).map((stat) => ({
                label: t('learn.tableOf', { n: stat.table }),
                value: stat.accuracy,
              }))}
            />
          </view>
        ) : (
          <text style={{ fontSize: '13px', color: theme.muted }}>{t('progress.noData')}</text>
        )}
      </Card>

      {rankLadderSection}
      {achievementsSection}

      <view style={{ height: '20px' }} />
    </Screen>
  );
}
