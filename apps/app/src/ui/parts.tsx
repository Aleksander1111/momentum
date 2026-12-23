import { useCallback, useState, type ReactNode } from 'react';
import { BackHandler, Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { router, useFocusEffect, useNavigation, type Href } from 'expo-router';
import { C, useWide } from './theme';
import { H, T } from './Text';
import { Chevron } from './icons';

/** A section heading, optionally led by an icon such as a project's logo */
export function Sect({ children, first, icon }: { children: ReactNode; first?: boolean; icon?: ReactNode }) {
  const space = { marginTop: first ? 0 : 22, marginBottom: 8 };
  if (!icon) return <H style={{ fontSize: 16, ...space }}>{children}</H>;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, ...space }}>
      {icon}
      <H style={{ fontSize: 16, flexShrink: 1 }}>{children}</H>
    </View>
  );
}

/** A raised, outlined panel on a wide screen; on a phone nothing, so the screen's width goes to what it holds */
export function useFrame(radius = 14): ViewStyle {
  return useWide() ? { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: radius } : {};
}

/** On a phone a list has no frame: its rows, divided by lines, line up with the screen's text. One floating over others keeps it. */
export function List({ children, style, float }: { children: ReactNode; style?: StyleProp<ViewStyle>; float?: boolean }) {
  const frame = useFrame();
  return (
    <View
      style={[
        float
          ? { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 14 }
          : frame.borderWidth
            ? frame
            : { marginHorizontal: -14 },
        { overflow: 'hidden' },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Row({
  children,
  first,
  selected,
  onPress,
  style,
}: {
  children: ReactNode;
  first?: boolean;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const base: StyleProp<ViewStyle> = [
    {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderTopWidth: first ? 0 : 1,
      borderTopColor: C.line,
      backgroundColor: selected ? C.card : undefined,
    },
    style,
  ];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={base}>
      {children}
    </Pressable>
  );
}

/** The info icon beside what it explains; a press opens or closes the explanation, which its owner shows */
export function InfoIcon({ open, onPress }: { open: boolean; onPress: () => void }) {
  const color = open ? C.ink : C.muted;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="About"
      accessibilityState={{ expanded: open }}
      hitSlop={8}
      style={{ width: 15, height: 15, borderRadius: 8, borderWidth: 1.2, borderColor: color, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
    >
      <T style={{ fontSize: 10, lineHeight: 12, fontWeight: '700', color }}>i</T>
    </Pressable>
  );
}

/** An explanation an info icon opened, beneath the row it belongs to */
export function InfoText({ children }: { children: ReactNode }) {
  return <T style={{ color: C.muted, fontSize: 12.5, paddingHorizontal: 14, paddingBottom: 12 }}>{children}</T>;
}

/** Row body: main line, optionally followed by an icon such as an info icon, plus optional muted sub-line; a sub-line without spaces, such as a path, may break anywhere. */
export function RowText({
  title,
  sub,
  size = 15,
  breakAnywhere,
  aside,
}: {
  title: string;
  sub?: ReactNode;
  size?: number;
  breakAnywhere?: boolean;
  aside?: ReactNode;
}) {
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      {aside ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <T style={{ fontSize: size, flexShrink: 1 }}>{title}</T>
          {aside}
        </View>
      ) : (
        <T style={{ fontSize: size }}>{title}</T>
      )}
      {sub ? (
        <T style={[{ color: C.muted, fontSize: 12.5, marginTop: 2 }, breakAnywhere && Platform.OS === 'web' ? ({ wordBreak: 'break-all' } as object) : null]}>
          {sub}
        </T>
      ) : null}
    </View>
  );
}

export function Count({ children }: { children: ReactNode }) {
  return (
    <View style={{ backgroundColor: C.card, borderRadius: 999, paddingVertical: 1, paddingHorizontal: 8 }}>
      <T style={{ color: C.muted, fontSize: 12 }}>{children}</T>
    </View>
  );
}

/**
 * Where Back goes from a screen inside a tab: to the screen beneath it in that tab, under `label`; to the tab it was
 * opened from when it is the first screen of its tab, as an entity a chat links; to the tab's home without history.
 */
export function useBack(label: string, home: Href): { label: string; onPress: () => void } {
  const beneath = (useNavigation().getState()?.index ?? 0) > 0;
  if (beneath) return { label, onPress: () => router.back() };
  if (router.canGoBack()) return { label: 'Back', onPress: () => router.back() };
  return { label, onPress: () => router.replace(home) };
}

/**
 * While `open`, Android's back button calls `close` instead of leaving the screen. Only on the screen in front: every
 * tab stays mounted, and one behind must not take back from the tab shown.
 */
export function useCloseOnBack(open: boolean, close: () => void) {
  useFocusEffect(
    useCallback(() => {
      if (!open || Platform.OS !== 'android') return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        close();
        return true;
      });
      return () => sub.remove();
    }, [open, close]),
  );
}

export function Back({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      // As tall as a line of controls, so what sits beside it lines up and what comes under it starts below
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 34, marginBottom: 10, alignSelf: 'flex-start' }}
    >
      <View
        style={{
          width: 8,
          height: 8,
          borderLeftWidth: 1.5,
          borderBottomWidth: 1.5,
          borderColor: C.muted,
          transform: [{ rotate: '45deg' }],
          marginLeft: 3,
        }}
      />
      <T style={{ color: C.muted, fontSize: 14 }}>{label}</T>
    </Pressable>
  );
}

export function Btn({
  label,
  kind,
  onPress,
  disabled,
  small,
  style,
}: {
  label: string;
  kind: 'primary' | 'ghost';
  onPress: () => void;
  disabled?: boolean;
  /** Fits inside a row */
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 999,
          paddingVertical: small ? 6 : 12,
          paddingHorizontal: small ? 14 : 22,
          opacity: disabled ? 0.5 : 1,
        },
        kind === 'primary'
          ? { backgroundColor: C.accent }
          : { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
        style,
      ]}
    >
      <T style={{ fontSize: small ? 13.5 : 15, fontWeight: '700', color: kind === 'primary' ? C.surface : C.ink }}>{label}</T>
    </Pressable>
  );
}

/** Serif picker with a down chevron and a dropdown of options, each optionally led by an icon such as a project's logo. */
export function Pick({
  value,
  options,
  onChange,
  icon,
  up,
}: {
  value: string | null;
  options: string[];
  onChange: (v: string) => void;
  icon?: (option: string, size: number) => ReactNode;
  /** Opens upwards, for a picker at the bottom of the screen */
  up?: boolean;
}) {
  const [open, setOpen] = useState(false);
  useCloseOnBack(open, () => setOpen(false));
  return (
    <View style={{ zIndex: 10, flexShrink: 1, minWidth: 0 }}>
      <Pressable onPress={() => setOpen((o) => !o)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {value !== null && icon ? icon(value, 22) : null}
        <H numberOfLines={1} style={{ fontSize: 17, flexShrink: 1 }}>{value ?? ''}</H>
        <View
          style={{
            width: 7,
            height: 7,
            borderRightWidth: 2,
            borderBottomWidth: 2,
            borderColor: C.ink,
            transform: [{ translateY: -2 }, { rotate: '45deg' }],
          }}
        />
      </Pressable>
      {open ? (
        <List float style={[{ position: 'absolute', left: 0, minWidth: 220, boxShadow: '0 2px 8px rgba(30,41,59,.14)' }, up ? { bottom: 30 } : { top: 30 }]}>
          {options.map((o, i) => (
            <Row
              key={o}
              first={i === 0}
              selected={o === value}
              onPress={() => {
                setOpen(false);
                onChange(o);
              }}
            >
              {icon ? icon(o, 20) : null}
              <RowText title={o} />
            </Row>
          ))}
        </List>
      ) : null}
    </View>
  );
}

/** A row of choices, one on. */
export function Segmented<V extends string>({ value, options, onChange }: { value: V; options: { value: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'flex-start', backgroundColor: C.card, borderRadius: 999, padding: 2 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={{ paddingVertical: 2, paddingHorizontal: 10, borderRadius: 999, backgroundColor: on ? C.surface : undefined }}
          >
            <T style={{ fontSize: 12, color: on ? C.ink : C.muted, fontWeight: on ? '700' : '400' }}>{o.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export { Chevron };
