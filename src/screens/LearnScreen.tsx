import { Screen, Card, SectionHeader } from '../components/UI.js';
import { Icon } from '../components/Icon.js';
import { useApp, type CheatSheetKind } from '../app/providers/AppStore.js';
import { chunkRows, useViewport } from '../utils/viewport.js';
import { LESSONS, LESSON_GROUP_LABEL_KEYS, type Lesson, type LessonGroup } from '../app/data/lessons.js';
import type { MessageKey } from '../services/localization/index.js';

interface CheatSheetEntry {
  kind: CheatSheetKind;
  icon: string;
  labelKey: MessageKey;
  rangeKey: MessageKey;
}

const CHEAT_SHEETS: CheatSheetEntry[] = [
  { kind: 'tables', icon: 'grid', labelKey: 'learn.sheet.tables', rangeKey: 'learn.sheet.tablesRange' },
  { kind: 'squares', icon: 'square', labelKey: 'learn.sheet.squares', rangeKey: 'learn.sheet.squaresRange' },
  { kind: 'cubes', icon: 'cube', labelKey: 'learn.sheet.cubes', rangeKey: 'learn.sheet.cubesRange' },
  { kind: 'square_roots', icon: 'root', labelKey: 'learn.sheet.squareRoots', rangeKey: 'learn.sheet.squareRootsRange' },
  { kind: 'cube_roots', icon: 'root', labelKey: 'learn.sheet.cubeRoots', rangeKey: 'learn.sheet.cubeRootsRange' },
  { kind: 'frac_to_pct', icon: 'percent', labelKey: 'learn.sheet.fracToPct', rangeKey: 'learn.sheet.fracToPctRange' },
  { kind: 'pct_to_frac', icon: 'fraction', labelKey: 'learn.sheet.pctToFrac', rangeKey: 'learn.sheet.pctToFracRange' },
  { kind: 'decimals', icon: 'dot', labelKey: 'learn.sheet.decimals', rangeKey: 'learn.sheet.decimalsRange' },
  { kind: 'powers', icon: 'power', labelKey: 'learn.sheet.powers', rangeKey: 'learn.sheet.powersRange' },
  { kind: 'mul_shortcuts', icon: 'bolt', labelKey: 'learn.sheet.mulShortcuts', rangeKey: 'learn.sheet.mulShortcutsRange' },
];

/** Learn hub: cheat sheets plus the lesson library with completion state. */
export function LearnScreen() {
  const { t, theme, profile, push } = useApp();
  const vp = useViewport();
  const sheetCols = vp.isTablet ? 3 : 2;
  const sheetRows = chunkRows(CHEAT_SHEETS, sheetCols);

  const completedCount = LESSONS.filter((lesson) => profile.lessons[lesson.id]).length;

  // Group lessons while preserving first-appearance order.
  const groups: Array<{ group: LessonGroup; lessons: Lesson[] }> = [];
  for (const lesson of LESSONS) {
    const existing = groups.find((g) => g.group === lesson.group);
    if (existing) existing.lessons.push(lesson);
    else groups.push({ group: lesson.group, lessons: [lesson] });
  }

  return (
    <Screen
      title={t('learn.title')}
      subtitle={`${t('learn.subtitle')} · ${completedCount}/${LESSONS.length}`}
    >
      <SectionHeader title={t('learn.cheatSheet')} />
      <view style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {sheetRows.map((row, rowIndex) => (
          <view
            key={`sheet-row-${rowIndex}`}
            style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: '10px' }}
          >
            {row.map((sheet) => (
              <Card
                key={sheet.kind}
                onPress={() => push({ name: 'cheatsheet', kind: sheet.kind })}
                style={{
                  flexGrow: 1,
                  flexShrink: 1,
                  flexBasis: '0px',
                  padding: '14px',
                  borderRadius: '18px',
                }}
              >
                <view
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '19px',
                    backgroundColor: `${theme.primary}16`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '10px',
                  }}
                >
                  <Icon name={sheet.icon} size={18} color={theme.primary} />
                </view>
                <text style={{ fontSize: '14px', fontWeight: '700', color: theme.text }}>
                  {t(sheet.labelKey)}
                </text>
                <text style={{ fontSize: '11.5px', color: theme.muted, marginTop: '3px' }}>
                  {t(sheet.rangeKey)}
                </text>
              </Card>
            ))}
            {Array.from({ length: sheetCols - row.length }).map((_, emptyIndex) => (
              <view
                key={`sheet-pad-${emptyIndex}`}
                style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}
              />
            ))}
          </view>
        ))}
      </view>

      {groups.map((entry) => (
        <view key={entry.group} style={{ display: 'flex', flexDirection: 'column' }}>
          <SectionHeader title={t(LESSON_GROUP_LABEL_KEYS[entry.group])} />
          <Card style={{ paddingTop: '6px', paddingBottom: '6px' }}>
            {entry.lessons.map((lesson, lessonIndex) => {
              const done = Boolean(profile.lessons[lesson.id]);
              return (
                <view key={lesson.id}>
                  {lessonIndex > 0 ? (
                    <view style={{ height: '1px', backgroundColor: theme.hairline }} />
                  ) : null}
                  <view
                    bindtap={() => push({ name: 'lesson', id: lesson.id })}
                    className="aru-pressable"
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      minHeight: '62px',
                      paddingTop: '10px',
                      paddingBottom: '10px',
                    }}
                  >
                    <view
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '19px',
                        backgroundColor: done ? `${theme.success}1F` : `${theme.primary}14`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px',
                      }}
                    >
                      <Icon
                        name={done ? 'check' : lesson.icon}
                        size={17}
                        color={done ? theme.success : theme.primary}
                      />
                    </view>
                    <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
                      <text style={{ fontSize: '14.5px', fontWeight: '700', color: theme.text }}>
                        {lesson.title}
                      </text>
                      <text style={{ fontSize: '12px', color: theme.muted, marginTop: '2px' }}>
                        {`${lesson.minutes} ${t('common.minutes')} · ${
                          done ? t('learn.completed') : t('learn.notStarted')
                        }`}
                      </text>
                    </view>
                    <Icon name="chevronRight" size={17} color={theme.muted} />
                  </view>
                </view>
              );
            })}
          </Card>
        </view>
      ))}

      <view style={{ height: '20px' }} />
    </Screen>
  );
}
