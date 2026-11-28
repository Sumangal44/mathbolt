import type { ReactNode } from '@lynx-js/react';
import {
  Button as LynxButton,
  DialogBackdrop,
  DialogContent,
  DialogRoot,
  DialogView,
} from '@lynx-js/lynx-ui';
import { Icon } from './Icon.js';
import type { IconName } from './icons.js';
import { useApp } from '../app/providers/AppStore.js';

/** Transient toast shown at the top of the screen. */
export function ToastHost() {
  const { toast, theme } = useApp();
  if (!toast) return null;
  return (
    <view
      style={{
        position: 'absolute',
        top: '44px',
        left: '20px',
        right: '20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 90,
      }}
    >
      <view
        className="aru-grow"
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: '8px',
          paddingLeft: '18px',
          paddingRight: '18px',
          paddingTop: '11px',
          paddingBottom: '11px',
          borderRadius: '999px',
          backgroundColor: theme.glass,
          backgroundImage: theme.glassGradient,
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: theme.glassBorder,
          boxShadow: theme.shadowUp,
          maxWidth: '340px',
        }}
      >
        <Icon name="check" size={16} color={theme.success} />
        <text style={{ fontSize: '13px', color: theme.text, fontWeight: '700' }}>{toast.message}</text>
      </view>
    </view>
  );
}

/** Bottom sheet with cancel/confirm actions (reset, quit workout, ...). */
export function ConfirmSheet({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { theme, tapFeedback } = useApp();
  return (
    <DialogRoot
      show={open}
      onShowChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <DialogView
        style={{
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          zIndex: 80,
        }}
      >
        <DialogBackdrop
          style={{
            backgroundColor: 'rgba(8, 10, 20, 0.45)',
          }}
        />
        <DialogContent
          style={{
            width: '100%',
            maxWidth: '520px',
            backgroundColor: theme.elevated,
            backgroundImage: theme.glassGradient,
            borderTopLeftRadius: '30px',
            borderTopRightRadius: '30px',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: theme.glassBorder,
            boxShadow: theme.shadowUp,
            padding: '22px',
            paddingBottom: '30px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <view
            style={{
              width: '40px',
              height: '5px',
              borderRadius: '3px',
              backgroundColor: theme.inset,
              alignSelf: 'center',
            }}
          />
          <text style={{ fontSize: '18px', fontWeight: '800', color: theme.text, marginTop: '8px' }}>
            {title}
          </text>
          <text style={{ fontSize: '13.5px', color: theme.muted, lineHeight: '20px' }}>{body}</text>
          <view style={{ display: 'flex', flexDirection: 'row', gap: '10px', marginTop: '14px' }}>
            <LynxButton
              onClick={() => {
                tapFeedback();
                onCancel();
              }}
              className="aru-pressable"
              style={{
                flexGrow: 1,
                flexShrink: 1,
                flexBasis: '0px',
                height: '48px',
                borderRadius: '16px',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: theme.border,
                backgroundColor: theme.inset,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <text style={{ fontSize: '14.5px', fontWeight: '700', color: theme.text }}>
                {cancelLabel}
              </text>
            </LynxButton>
            <LynxButton
              onClick={() => {
                tapFeedback();
                onConfirm();
              }}
              className="aru-pressable"
              style={{
                flexGrow: 1,
                flexShrink: 1,
                flexBasis: '0px',
                height: '48px',
                borderRadius: '16px',
                borderWidth: '1.5px',
                borderStyle: 'solid',
                borderColor: destructive ? `${theme.error}55` : theme.glassCtaBorder,
                backgroundColor: destructive ? theme.errorSoft : theme.glassCta,
                backgroundImage: destructive ? theme.glassGradient : theme.glassCtaGradient,
                boxShadow: theme.shadowUp,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <text style={{ fontSize: '14.5px', fontWeight: '800', color: destructive ? theme.error : theme.primary }}>
                {confirmLabel}
              </text>
            </LynxButton>
          </view>
        </DialogContent>
      </DialogView>
    </DialogRoot>
  );
}

/** Small tinted note used for hints inside cards. */
export function InlineNote({ icon, children }: { icon: IconName; children: ReactNode }) {
  const { theme } = useApp();
  return (
    <view
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: '8px',
        paddingLeft: '12px',
        paddingRight: '12px',
        paddingTop: '10px',
        paddingBottom: '10px',
        borderRadius: '14px',
        backgroundColor: `${theme.primary}14`,
        width: '100%',
      }}
    >
      <Icon name={icon} size={15} color={theme.primary} />
      <view style={{ flexGrow: 1, flexShrink: 1, flexBasis: '0px' }}>{children}</view>
    </view>
  );
}
