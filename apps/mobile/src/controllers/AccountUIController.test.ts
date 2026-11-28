import {UC01, UC02, COMMON} from '../constants/messages';
import {AccountUIController, AccountView, RegistrationInput} from './AccountUIController';
import type {AccountService} from './account/AccountService';
import {isValidEmail, meetsPasswordRules, toMalaysianMobile} from './account/accountValidation';
import {PLACEHOLDER, createPlaceholderAccountService} from './account/placeholderAccountService';

function fakeView<F extends string>() {
  const calls = {loading: [] as boolean[], fieldErrors: [] as Array<Partial<Record<F, string>>>, errors: [] as string[], messages: [] as string[], signedIn: 0};
  const view: AccountView<F> = {
    setLoading: value => calls.loading.push(value),
    showFieldErrors: value => calls.fieldErrors.push(value),
    showError: value => calls.errors.push(value),
    showMessage: value => calls.messages.push(value),
    onSignedIn: () => { calls.signedIn += 1; },
  };
  return {view, calls};
}

const validForm: RegistrationInput = {
  email: 'new@example.com', displayName: 'Aisyah', phone: '019-876 5432',
  password: 'Strong#123', confirmPassword: 'Strong#123', privacyAccepted: true,
};
const instant: AccountService = createPlaceholderAccountService(0);

describe('AccountUIController: UC-01 Register Account', () => {
  const controller = new AccountUIController(instant);

  it('shows each on-screen error under its field and does not call the backend', async () => {
    const register = jest.fn();
    const local = new AccountUIController({...instant, register});
    const {view, calls} = fakeView<string>();
    await local.submitRegistration({email: 'bad', displayName: ' ', phone: '12345', password: 'weak', confirmPassword: 'other', privacyAccepted: false}, view);
    expect(calls.fieldErrors.at(-1)).toEqual({
      email: UC01.M2, displayName: UC01.M3, phone: UC01.M6, password: UC01.M4, confirmPassword: UC01.M5, privacy: UC01.M9,
    });
    expect(register).not.toHaveBeenCalled();
  });

  it('shows M1 and signs in on success, with a loading state while waiting', async () => {
    const {view, calls} = fakeView<string>();
    await controller.submitRegistration(validForm, view);
    expect(calls.messages).toEqual([UC01.M1]);
    expect(calls.loading).toEqual([true, false]);
    expect(calls.signedIn).toBe(1);
  });

  it('shows M7 under Email and M8 under Mobile number for taken values', async () => {
    const email = fakeView<string>();
    await controller.submitRegistration({...validForm, email: PLACEHOLDER.takenEmail}, email.view);
    expect(email.calls.fieldErrors.at(-1)).toEqual({email: UC01.M7});

    const phone = fakeView<string>();
    await controller.submitRegistration({...validForm, phone: '012-345 6789'}, phone.view);
    expect(phone.calls.fieldErrors.at(-1)).toEqual({phone: UC01.M8});
    expect(phone.calls.signedIn).toBe(0);
  });

  it('shows the shared network message as a banner', async () => {
    const {view, calls} = fakeView<string>();
    await controller.submitRegistration({...validForm, email: PLACEHOLDER.offlineEmail}, view);
    expect(calls.errors).toEqual([COMMON.NETWORK]);
  });
});

describe('AccountUIController: UC-02 Log In', () => {
  const controller = new AccountUIController(instant);

  it('asks for both fields when one is empty (M8)', async () => {
    const {view, calls} = fakeView<string>();
    await controller.submitLogin('', 'x', view);
    expect(calls.errors).toEqual([UC02.M8]);
  });

  it('uses the same message for an unknown email and a wrong password (M1, NFR-03)', async () => {
    const unknown = fakeView<string>();
    await controller.submitLogin('nobody@example.com', PLACEHOLDER.password, unknown.view);
    const wrong = fakeView<string>();
    await controller.submitLogin(PLACEHOLDER.demoEmail, 'Wrong#123', wrong.view);
    expect(unknown.calls.errors).toEqual([UC02.M1]);
    expect(wrong.calls.errors).toEqual(unknown.calls.errors);
  });

  it('blocks a suspended account (M2) and signs in the demo account', async () => {
    const suspended = fakeView<string>();
    await controller.submitLogin(PLACEHOLDER.suspendedEmail, PLACEHOLDER.password, suspended.view);
    expect(suspended.calls.errors).toEqual([UC02.M2]);

    const demo = fakeView<string>();
    await controller.submitLogin(PLACEHOLDER.demoEmail, PLACEHOLDER.password, demo.view);
    expect(demo.calls.signedIn).toBe(1);
  });
});

describe('account validation', () => {
  it('accepts common Malaysian mobile formats and stores +60…', () => {
    expect(toMalaysianMobile('012-345 6789')).toBe('+60123456789');
    expect(toMalaysianMobile('+60 11-2345 6789')).toBe('+601123456789');
    expect(toMalaysianMobile('60198765432')).toBe('+60198765432');
    expect(toMalaysianMobile('03-1234 5678')).toBeNull(); // landline
    expect(toMalaysianMobile('+65 9123 4567')).toBeNull(); // Singapore
  });

  it('checks the NFR-01 password rules and email format', () => {
    expect(meetsPasswordRules('Strong#123')).toBe(true);
    expect(meetsPasswordRules('strong#123')).toBe(false);
    expect(meetsPasswordRules('Strong123')).toBe(false);
    expect(meetsPasswordRules('Sh#1')).toBe(false);
    expect(isValidEmail('a@b.my')).toBe(true);
    expect(isValidEmail('a@b')).toBe(false);
  });
});
