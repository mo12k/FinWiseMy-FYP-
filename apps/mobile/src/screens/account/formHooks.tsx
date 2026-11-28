import React, {useRef, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ConfirmDialog} from '../../components';
import {FormView, useAccountUIController} from '../../controllers/AccountUIController';
import type {RootStackParamList} from '../../navigation/routeTypes';

export type Banner = {tone: 'success' | 'danger' | 'info'; text: string} | null;

/**
 * The "View" half of the controller contract for one form: it keeps what the controller asks the
 * screen to show (spinner, errors under fields, a banner) in React state.
 * `onDone` gets the controller's result and the success message it showed, if any.
 */
export function useFormView<F extends string, R = void>(onDone: (result: R, message: string | null) => void) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<F, string>>>({});
  const [banner, setBanner] = useState<Banner>(null);
  const message = useRef<string | null>(null);
  const done = useRef(onDone);
  done.current = onDone;

  const view: FormView<F, R> = {
    setLoading,
    showFieldErrors: setErrors,
    showError: text => setBanner({tone: 'danger', text}),
    showMessage: text => { message.current = text; setBanner({tone: 'success', text}); },
    onDone: result => done.current(result, message.current),
  };
  const reset = () => { message.current = null; setBanner(null); };
  return {view, loading, errors, banner, setBanner, reset};
}

/** UC-03 Log Out: the confirmation dialog (M1) and what happens after it. Use `dialog` in the screen's JSX. */
export function useLogout() {
  const controller = useAccountUIController();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const confirm = () => controller.logout({
    setLoading,
    showError: () => setOpen(false),
    onDone: () => { setOpen(false); navigation.reset({index: 0, routes: [{name: 'SignIn'}]}); },
  });

  const dialog = (
    <ConfirmDialog visible={open} title="Log out" message={controller.confirmLogoutMessage()} confirmLabel="Log Out" danger loading={loading}
      onConfirm={confirm} onCancel={() => setOpen(false)} />
  );
  return {requestLogout: () => setOpen(true), dialog};
}
