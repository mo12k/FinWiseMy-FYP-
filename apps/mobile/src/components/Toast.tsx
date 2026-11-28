import React, {PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {space} from '../theme/tokens';
import {Banner} from './Feedback';

const SHOW_FOR_MS = 3500;

type ToastValue = {show: (message: string, tone?: 'success' | 'danger' | 'info') => void};
const ToastContext = createContext<ToastValue>({show: () => undefined});

/** A short message at the top of the screen that goes away by itself ("Profile updated."). */
export function ToastProvider({children}: PropsWithChildren) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<{message: string; tone: 'success' | 'danger' | 'info'} | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const show = useCallback<ToastValue['show']>((message, tone = 'success') => {
    if (timer.current) clearTimeout(timer.current);
    setToast({message, tone});
    timer.current = setTimeout(() => setToast(null), SHOW_FOR_MS);
  }, []);
  const value = useMemo(() => ({show}), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <View pointerEvents="box-none" style={[styles.holder, {top: insets.top + space.sm}]}>
          <Banner tone={toast.tone} message={toast.message} onClose={() => setToast(null)} />
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastValue {
  return useContext(ToastContext);
}

const styles = StyleSheet.create({
  holder: {position: 'absolute', left: space.lg, right: space.lg, zIndex: 10},
});
