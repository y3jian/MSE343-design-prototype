import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C, R, shadow } from '../theme';
import { Icon } from './Icon';
import { Row, T } from './ui';

/* ---------------- Toast: confirmations with an optional Undo (M2 #8, #11, F30) ---------------- */
export interface ToastAction {
  label: string;
  onClick: () => void;
}
type Show = (message: string, action?: ToastAction) => void;
const ToastContext = createContext<Show>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; action?: ToastAction; key: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const anim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  const hide = useCallback(() => {
    Animated.timing(anim, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => setToast(null));
  }, [anim]);

  const show = useCallback<Show>(
    (message, action) => {
      clearTimeout(timer.current);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setToast({ message, action, key: Date.now() });
      anim.setValue(0);
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 6 }).start();
      // Give people time to reach an Undo button; plain confirmations clear sooner.
      timer.current = setTimeout(hide, action ? 6000 : 2800);
    },
    [anim, hide],
  );

  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <Animated.View
          pointerEvents="box-none"
          style={[s.toastWrap, { bottom: insets.bottom + 92, opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}
        >
          <View style={s.toast} accessibilityLiveRegion="polite" accessibilityRole="alert">
            <Icon name="check" size={16} color="#fff" />
            <T bold size={15} color="#fff" style={{ flexShrink: 1 }}>
              {toast.message}
            </T>
            {toast.action && (
              <Pressable
                hitSlop={10}
                onPress={() => {
                  toast.action!.onClick();
                  hide();
                }}
              >
                <T bold size={15} color="#f6c9b3" style={{ textDecorationLine: 'underline' }}>
                  {toast.action.label}
                </T>
              </Pressable>
            )}
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

/* ---------------- Bottom sheet dialog (replaces the web <Modal>) ---------------- */
export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const y = useRef(new Animated.Value(60)).current;
  useEffect(() => {
    if (open) {
      y.setValue(60);
      Animated.spring(y, { toValue: 0, useNativeDriver: true, speed: 16, bounciness: 4 }).start();
    }
  }, [open, y]);
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Close dialog" />
        <Animated.View style={[s.sheet, { paddingBottom: insets.bottom + 16, transform: [{ translateY: y }] }]}>
          <View style={s.grabber} />
          <ScrollView contentContainerStyle={{ gap: 16, padding: 20, paddingTop: 8 }} keyboardShouldPersistTaps="handled" bounces={false}>
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* ---------------- Full-height page sheet (composer, tag explorer) ---------------- */
export function PageSheet({ open, onClose, title, eyebrow, children }: { open: boolean; onClose: () => void; title: ReactNode; eyebrow?: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: C.page }}>
        <Row between align="flex-start" style={{ padding: 20, paddingBottom: 12, paddingTop: Platform.OS === 'android' ? insets.top + 12 : 20 }}>
          <View style={{ flex: 1, gap: 2 }}>
            {eyebrow && (
              <T bold size={13} color={C.accent} style={{ letterSpacing: 0.6, textTransform: 'uppercase' }}>
                {eyebrow}
              </T>
            )}
            {typeof title === 'string' ? (
              <T bold size={26} lh={1.2}>
                {title}
              </T>
            ) : (
              title
            )}
          </View>
          <Pressable onPress={onClose} hitSlop={10} style={s.close} accessibilityLabel="Close">
            <Icon name="x" size={20} />
          </Pressable>
        </Row>
        <ScrollView contentContainerStyle={{ gap: 16, padding: 20, paddingTop: 4, paddingBottom: insets.bottom + 32 }} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  toastWrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center', zIndex: 100 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.ink, paddingHorizontal: 18, paddingVertical: 14, borderRadius: R.md, maxWidth: 520, ...shadow.float },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(41, 30, 18, 0.45)' },
  sheet: { marginTop: 'auto', maxHeight: '90%', backgroundColor: C.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, ...shadow.float },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginTop: 10, marginBottom: 6 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.subtle, alignItems: 'center', justifyContent: 'center' },
});
