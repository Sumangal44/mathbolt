import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import {
  Button as LynxButton,
  Switch as LynxSwitch,
  SwitchTrack,
  SwitchThumb,
} from '@lynx-js/lynx-ui';
import { useApp } from '../app/providers/AppStore.js';
import { Icon } from './Icon.js';

/* ------------------------------------------------------------------ */
/* Screen scaffolding                                                  */
/* ------------------------------------------------------------------ */

export function Screen({
  children,
  title,
  subtitle,
  trailing,
  scroll = true,
  contentStyle,
  onBack,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  trailing?: ReactNode;
  scroll?: boolean;
  contentStyle?: CSSProperties;
  onBack?: () => void;
}) {
  const { theme, tapFeedback } = useApp();

  const body = (
    <view
      style={{
        width: '100%',
        maxWidth: '680px',
        alignSelf: 'center',
        display: 'flex',
        flexDirection: 'column',
        paddingLeft: '20px',
        paddingRight: '20px',
        paddingBottom: '40px',
        ...(contentStyle ?? {}),
      }}
    >
      {children}
    </view>
  );

  return (
    <view
      style={{
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: '0px',
        width: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {(title || trailing || onBack) && (
        <view
          style={{
            width: '100%',
            paddingLeft: '20px',
            paddingRight: '20px',
            paddingTop: '14px',
            paddingBottom: '10px',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {onBack ? (
            <LynxButton
              onClick={() => {
                tapFeedback();
                onBack();
              }}
              className="aru-pressable"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '20px',
                backgroundColor: theme.surface,
                boxShadow: theme.shadowUp,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '12px',
              }}
            >
              <Icon name="chevronLeft" size={20} color={theme.text} />
            </LynxButton>
          ) : null}
          <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', display: 'flex', flexDirection: 'column' }}>
            {title ? (
              <text
                style={{
                  fontSize: '28px',
                  fontWeight: '800',
                  color: theme.text,
                  letterSpacing: '-0.5px',
                }}
              >
                {title}
              </text>
            ) : null}
            {subtitle ? (
              <text style={{ fontSize: '14px', color: theme.muted, marginTop: '4px' }}>
                {subtitle}
              </text>
            ) : null}
          </view>
          {trailing}
        </view>
      )}
      {scroll ? (
        <scroll-view
          scroll-orientation="vertical"
          style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', width: '100%', minHeight: 0 }}
        >
          {body}
        </scroll-view>
      ) : (
        body
      )}
    </view>
  );
}

/* ------------------------------------------------------------------ */
/* Ambient decorative shapes                                           */
/* ------------------------------------------------------------------ */

export function Ambient() {
  const { theme } = useApp();
  return (
    <view
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
      }}
    >
      <view
        style={{
          position: 'absolute',
          top: '-110px',
          right: '-70px',
          width: '260px',
          height: '260px',
          borderRadius: '130px',
          backgroundColor: theme.ambientA,
        }}
      />
      <view
        style={{
          position: 'absolute',
          top: '60px',
          left: '-95px',
          width: '210px',
          height: '210px',
          borderRadius: '105px',
          backgroundColor: theme.ambientB,
        }}
      />
      <view
        style={{
          position: 'absolute',
          bottom: '-60px',
          right: '-50px',
          width: '220px',
          height: '220px',
          borderRadius: '110px',
          backgroundColor: theme.ambientC,
        }}
      />
    </view>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

export function Card({
  children,
  style,
  inset = false,
  onPress,
}: {
  children: ReactNode;
  style?: CSSProperties;
  inset?: boolean;
  onPress?: () => void;
}) {
  const { theme, tapFeedback } = useApp();
  const base: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: inset ? theme.inset : theme.glassSurface,
    backgroundImage: inset ? undefined : theme.glassGradient,
    borderRadius: '22px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: inset ? theme.insetBorder : theme.glassBorder,
    padding: '18px',
    boxShadow: inset ? theme.shadowDown : theme.shadowUp,
    ...(style ?? {}),
  };

  if (onPress) {
    return (
      <view
        bindtap={() => {
          tapFeedback();
          onPress();
        }}
        className="aru-pressable"
        style={base}
      >
        {children}
      </view>
    );
  }
  return <view style={base}>{children}</view>;
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { theme } = useApp();
  return (
    <view
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: '24px',
        marginBottom: '12px',
      }}
    >
      <text style={{ fontSize: '18px', fontWeight: '700', color: theme.text }}>{title}</text>
      {actionLabel && onAction ? (
        <view
          bindtap={onAction}
          className="aru-pressable"
          style={{
            paddingTop: '4px',
            paddingBottom: '4px',
            paddingLeft: '6px',
            paddingRight: '6px',
          }}
        >
          <text style={{ fontSize: '13px', fontWeight: '600', color: theme.primary }}>
            {actionLabel}
          </text>
        </view>
      ) : null}
    </view>
  );
}

export function StatTile({
  label,
  value,
  suffix,
  accent,
  icon,
}: {
  label: string;
  value: string;
  suffix?: string;
  accent?: string;
  icon?: string;
}) {
  const { theme } = useApp();
  const tint = accent ?? theme.primary;
  return (
    <view
      style={{
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: '0px',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: theme.glassSurface,
        backgroundImage: theme.glassGradient,
        borderRadius: '20px',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: theme.glassBorder,
        padding: '14px',
        boxShadow: theme.shadowUp,
        marginRight: '10px',
        marginBottom: '10px',
      }}
    >
      {icon ? (
        <view
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '15px',
            backgroundColor: `${tint}1F`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '8px',
          }}
        >
          <Icon name={icon} size={16} color={tint} />
        </view>
      ) : null}
      <text style={{ fontSize: '22px', fontWeight: '800', color: theme.text }}>
        {value}
        {suffix ? (
          <text style={{ fontSize: '13px', color: theme.muted, fontWeight: '600' }}>{suffix}</text>
        ) : null}
      </text>
      <text style={{ fontSize: '12px', color: theme.muted, marginTop: '2px' }}>{label}</text>
    </view>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon: string;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { theme } = useApp();
  return (
    <view
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: '44px',
        paddingBottom: '44px',
        paddingLeft: '24px',
        paddingRight: '24px',
        backgroundColor: theme.glassSurface,
        backgroundImage: theme.glassGradient,
        borderRadius: '24px',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: theme.glassBorder,
        boxShadow: theme.shadowUp,
      }}
    >
      <view
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '32px',
          backgroundColor: `${theme.primary}1A`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '14px',
        }}
      >
        <Icon name={icon} size={28} color={theme.primary} />
      </view>
      <text style={{ width: '100%', fontSize: '17px', fontWeight: '700', color: theme.text, textAlign: 'center' }}>
        {title}
      </text>
      <text
        style={{
          width: '100%',
          fontSize: '14px',
          color: theme.muted,
          textAlign: 'center',
          marginTop: '6px',
          lineHeight: '20px',
        }}
      >
        {body}
      </text>
      {actionLabel && onAction ? (
        <view style={{ marginTop: '16px', alignSelf: 'stretch' }}>
          <Button label={actionLabel} variant="primary" onPress={onAction} />
        </view>
      ) : null}
    </view>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  full = true,
  size = 'md',
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: string;
  full?: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  style?: CSSProperties;
}) {
  const { theme, tapFeedback } = useApp();

  const heightPx = size === 'lg' ? 56 : size === 'sm' ? 40 : 50;
  const fontSize = size === 'lg' ? '17px' : size === 'sm' ? '14px' : '16px';

  const palette = {
    primary: {
      backgroundColor: disabled ? theme.inset : theme.primary,
      backgroundImage: disabled
        ? undefined
        : `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDeep})`,
      borderColor: disabled ? theme.insetBorder : 'rgba(255, 255, 255, 0.24)',
      borderWidth: '1px',
      color: disabled ? theme.muted : '#FFFFFF',
      boxShadow: disabled ? 'none' : `0 10px 24px ${theme.primary}45`,
    },
    secondary: {
      backgroundColor: theme.glassSurface,
      backgroundImage: theme.glassGradient,
      borderColor: theme.glassBorder,
      borderWidth: '1px',
      color: theme.text,
      boxShadow: theme.shadowUp,
    },
    ghost: {
      backgroundColor: 'transparent',
      backgroundImage: undefined,
      borderColor: 'transparent',
      borderWidth: 0,
      color: theme.primary,
      boxShadow: 'none',
    },
    danger: {
      backgroundColor: theme.error,
      backgroundImage: undefined,
      borderColor: 'rgba(255, 255, 255, 0.22)',
      borderWidth: '1px',
      color: '#FFFFFF',
      boxShadow: `0 10px 22px ${theme.error}40`,
    },
  }[variant];

  const iconColor = palette.color;

  const handle = () => {
    if (disabled) return;
    tapFeedback();
    onPress();
  };

  return (
    <LynxButton
      onClick={handle}
      disabled={disabled}
      className="aru-pressable"
      style={{
        height: `${heightPx}px`,
        borderRadius: `${heightPx / 2}px`,
        paddingLeft: '22px',
        paddingRight: '22px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: full ? 'stretch' : 'flex-start',
        backgroundColor: palette.backgroundColor,
        backgroundImage: palette.backgroundImage,
        borderWidth: palette.borderWidth,
        borderStyle: 'solid',
        borderColor: palette.borderColor,
        boxShadow: palette.boxShadow,
        opacity: disabled ? 0.7 : 1,
        ...(style ?? {}),
      }}
    >
      {icon ? (
        <Icon name={icon} size={18} color={iconColor} style={{ marginRight: '8px' }} />
      ) : null}
      <text
        style={{
          fontSize,
          fontWeight: '700',
          color: palette.color,
          letterSpacing: '0.2px',
        }}
      >
        {label}
      </text>
    </LynxButton>
  );
}

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { theme, tapFeedback } = useApp();
  return (
    <view
      style={{
        display: 'flex',
        flexDirection: 'row',
        backgroundColor: theme.inset,
        borderRadius: '16px',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: theme.insetBorder,
        padding: '4px',
        boxShadow: theme.shadowDown,
      }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <view
            key={option.value}
            bindtap={() => {
              tapFeedback();
              onChange(option.value);
            }}
            className="aru-pressable"
            style={{
              flexGrow: 1,
              flexShrink: 1,
              flexBasis: '0px',
              height: '38px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? theme.glassSurface : 'transparent',
              backgroundImage: active ? theme.glassGradient : undefined,
              borderWidth: active ? '1px' : 0,
              borderStyle: 'solid',
              borderColor: active ? theme.glassBorder : 'transparent',
              boxShadow: active ? theme.shadowUp : 'none',
            }}
          >
            <text
              style={{
                fontSize: '14px',
                fontWeight: active ? '700' : '600',
                color: active ? theme.text : theme.muted,
              }}
            >
              {option.label}
            </text>
          </view>
        );
      })}
    </view>
  );
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}) {
  const { theme, tapFeedback } = useApp();
  return (
    <LynxSwitch
      checked={checked}
      onChange={(next) => {
        tapFeedback();
        onChange(next);
      }}
      className="aru-pressable"
    >
      <SwitchTrack
        style={{
          width: '52px',
          height: '30px',
          borderRadius: '15px',
          backgroundColor: checked ? theme.primary : theme.inset,
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: checked ? 'rgba(255, 255, 255, 0.22)' : theme.insetBorder,
          boxShadow: checked ? `0 4px 12px ${theme.primary}40` : theme.shadowDown,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: checked ? 'flex-end' : 'flex-start',
          padding: '3px',
        }}
      >
        <SwitchThumb
          style={{
            width: '24px',
            height: '24px',
            borderRadius: '12px',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 2px 5px rgba(0,0,0,0.18)',
          }}
        />
      </SwitchTrack>
      {label ? <text style={{ display: 'none' }}>{label}</text> : null}
    </LynxSwitch>
  );
}

export function Chip({
  label,
  active = false,
  onPress,
  icon,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: string;
}) {
  const { theme, tapFeedback } = useApp();
  return (
    <view
      bindtap={() => {
        tapFeedback();
        onPress?.();
      }}
      className="aru-pressable"
      style={{
        height: '40px',
        paddingLeft: '16px',
        paddingRight: '16px',
        borderRadius: '20px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: active ? theme.primary : theme.glassSurface,
        backgroundImage: active
          ? `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDeep})`
          : theme.glassGradient,
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: active ? 'rgba(255, 255, 255, 0.28)' : theme.glassBorder,
        boxShadow: active ? `0 8px 18px ${theme.primary}40` : theme.shadowUp,
        marginRight: '8px',
        marginBottom: '8px',
      }}
    >
      {icon ? (
        <Icon
          name={icon}
          size={15}
          color={active ? '#FFFFFF' : theme.muted}
          style={{ marginRight: '6px' }}
        />
      ) : null}
      <text
        style={{
          fontSize: '14px',
          fontWeight: '600',
          color: active ? '#FFFFFF' : theme.text,
        }}
      >
        {label}
      </text>
    </view>
  );
}

export function Row({
  label,
  value,
  onPress,
  icon,
  danger = false,
  trailing,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  icon?: string;
  danger?: boolean;
  trailing?: ReactNode;
}) {
  const { theme, tapFeedback } = useApp();
  const tint = danger ? theme.error : theme.text;

  const content = (
    <view
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: '54px',
        paddingTop: '8px',
        paddingBottom: '8px',
      }}
    >
      {icon ? (
        <view
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '17px',
            backgroundColor: danger ? theme.errorSoft : `${theme.primary}14`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '12px',
          }}
        >
          <Icon name={icon} size={17} color={danger ? theme.error : theme.primary} />
        </view>
      ) : null}
      <text style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px', fontSize: '15px', fontWeight: '600', color: tint }}>{label}</text>
      {value ? (
        <text
          style={{
            fontSize: '14px',
            color: theme.muted,
            marginRight: onPress || trailing ? '6px' : 0,
          }}
        >
          {value}
        </text>
      ) : null}
      {trailing}
      {onPress ? <Icon name="chevronRight" size={17} color={theme.muted} /> : null}
    </view>
  );

  if (!onPress) return content;
  return (
    <view
      bindtap={() => {
        tapFeedback();
        onPress();
      }}
      className="aru-pressable"
    >
      {content}
    </view>
  );
}

/* ------------------------------------------------------------------ */
/* Progress                                                            */
/* ------------------------------------------------------------------ */

export function ProgressBar({
  percent,
  color,
  height = 8,
  track,
}: {
  percent: number;
  color?: string;
  height?: number;
  track?: string;
}) {
  const { theme } = useApp();
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <view
      style={{
        width: '100%',
        height: `${height}px`,
        borderRadius: `${height / 2}px`,
        backgroundColor: track ?? theme.inset,
        overflow: 'hidden',
        boxShadow: track ? 'none' : theme.shadowDown,
        display: 'flex',
      }}
    >
      <view
        className="aru-grow"
        style={{
          width: `${clamped}%`,
          height: `${height}px`,
          borderRadius: `${height / 2}px`,
          backgroundColor: color ?? theme.primary,
        }}
      />
    </view>
  );
}

/** Circular progress ring rendered as native SVG (exact and cheap). */
export function Ring({
  percent,
  size = 148,
  thickness = 13,
  color,
  children,
}: {
  percent: number;
  size?: number;
  thickness?: number;
  color?: string;
  children?: ReactNode;
}) {
  const { theme } = useApp();
  const clamped = Math.max(0, Math.min(100, percent));

  const radius = 50 - thickness / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const trackColor = theme.inset;
  const progressColor = color ?? theme.primary;

  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
<circle cx="50" cy="50" r="${radius}" fill="none" stroke="${trackColor}" stroke-width="${thickness}"/>
<circle cx="50" cy="50" r="${radius}" fill="none" stroke="${progressColor}" stroke-width="${thickness}" stroke-linecap="round" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" transform="rotate(-90 50 50)"/>
</svg>`;

  return (
    <view
      style={{
        width: `${size}px`,
        height: `${size}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <svg
        content={markup}
        style={{ position: 'absolute', width: `${size}px`, height: `${size}px`, left: 0, top: 0 }}
      />
      <view style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </view>
    </view>
  );
}
