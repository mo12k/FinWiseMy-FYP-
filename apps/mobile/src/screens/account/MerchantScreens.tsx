import React, {useState} from 'react';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Banner, Button, Card, DemoShortcut, DetailRow, EmptyState, FormSection, Header, StatusBadge, TextField, useToast} from '../../components';
import type {Tone} from '../../components';
import {UC06} from '../../constants/messages';
import {useAccountSnapshot, useAccountUIController} from '../../controllers/AccountUIController';
import {formatMalaysianMobile} from '../../controllers/account/accountValidation';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {useFormView} from './formHooks';

const statusTone: Record<'Pending' | 'Approved' | 'Rejected', Tone> = {Pending: 'warning', Approved: 'success', Rejected: 'danger'};

/** AccountUI: merchant application form (UC-06 steps 2-6, A1, A3). Business name, type and category only. */
export function MerchantApplicationScreen({navigation}: NativeStackScreenProps<RootStackParamList, 'MerchantApplication'>) {
  const controller = useAccountUIController();
  const account = useAccountSnapshot();
  const toast = useToast();
  // A3: after a rejection the form starts with the previous details.
  const previous = account.application?.status === 'Rejected' ? account.application : null;
  const [businessName, setBusinessName] = useState(previous?.businessName ?? '');
  const [businessType, setBusinessType] = useState(previous?.businessType ?? '');
  const [businessCategory, setBusinessCategory] = useState(previous?.businessCategory ?? '');
  const form = useFormView<'businessName' | 'businessType' | 'businessCategory'>((_result, message) => {
    if (message) toast.show(message);
    navigation.replace('MerchantStatus');
  });

  const submit = () => { form.reset(); controller.submitMerchantApplication({businessName, businessType, businessCategory}, form.view); };

  return (
    <AppScreen>
      <Header icon="store" title={previous ? 'Correct and resubmit' : 'Become a merchant'} subtitle="Tell us about your business. An administrator will review your application." />
      {form.banner ? <Banner tone={form.banner.tone} message={form.banner.text} onClose={form.reset} /> : null}
      <FormSection>
        <TextField label="Business name" icon="briefcase" value={businessName} onChangeText={setBusinessName} error={form.errors.businessName} />
        <TextField label="Business type" icon="briefcase" value={businessType} onChangeText={setBusinessType} error={form.errors.businessType} placeholder="e.g. Sole proprietorship" />
        <TextField label="Business category" icon="store" value={businessCategory} onChangeText={setBusinessCategory} error={form.errors.businessCategory} placeholder="e.g. Food & Beverage" />
      </FormSection>
      <Card>
        <AppText variant="label">Contact details</AppText>
        <AppText variant="caption" tone="muted">Taken from your profile. Update them in My Profile.</AppText>
        <DetailRow label="Email" value={account.email} />
        <DetailRow label="Mobile number" value={formatMalaysianMobile(account.phone)} />
      </Card>
      <Button label="Submit Application" onPress={submit} loading={form.loading} />
    </AppScreen>
  );
}

/** AccountUI: latest merchant application (UC-06 steps 7-8, A2-A4). */
export function MerchantStatusScreen({navigation, route}: NativeStackScreenProps<RootStackParamList, 'MerchantStatus'>) {
  const controller = useAccountUIController();
  const account = useAccountSnapshot();
  const application = account.application;

  if (!application) {
    return (
      <AppScreen>
        <EmptyState icon="store" title="No application yet" message="You have not applied to become a merchant." action={<Button label="Become a Merchant" onPress={() => navigation.replace('MerchantApplication')} />} />
      </AppScreen>
    );
  }
  // The message from the entry point (M4) only fits while the application is still Pending; once approved it is M5 (A4).
  const notice = application.status === 'Approved' ? UC06.M5 : application.status === 'Pending' ? route.params?.message : undefined;

  return (
    <AppScreen>
      <Header icon="store" title="Merchant application" subtitle="The latest application on your account." />
      {notice ? <Banner tone={application.status === 'Approved' ? 'success' : 'info'} message={notice} /> : null}
      <Card>
        <StatusBadge tone={statusTone[application.status]} label={application.status} />
        <DetailRow label="Submitted" value={application.submittedOn} />
        <DetailRow label="Business name" value={application.businessName} />
        <DetailRow label="Business type" value={application.businessType} />
        <DetailRow label="Business category" value={application.businessCategory} />
      </Card>
      {application.status === 'Pending' ? <AppText tone="muted">An administrator is reviewing your application. You stay an ordinary user until it is approved.</AppText> : null}
      {application.status === 'Rejected' ? (
        <>
          <Card>
            <AppText variant="label">Reason from the administrator</AppText>
            <AppText>{application.rejectionReason ?? 'No reason was given.'}</AppText>
          </Card>
          <Button label="Correct and Resubmit" onPress={() => navigation.replace('MerchantApplication')} />
        </>
      ) : null}
      {application.status === 'Approved' ? <Button label="Switch Workspace" icon="swap" onPress={() => navigation.navigate('SwitchWorkspace')} /> : null}
      {controller.demo && application.status === 'Pending' ? (
        <DemoShortcut title="Demo only: stands in for the administrator">
          <AppText variant="caption" tone="muted">The administrator portal is not connected yet. Use these to see the other statuses.</AppText>
          <Button label="Approve my application" variant="secondary" onPress={() => controller.demoDecideApplication('Approved')} />
          <Button label="Reject my application" variant="secondary" onPress={() => controller.demoDecideApplication('Rejected')} />
        </DemoShortcut>
      ) : null}
    </AppScreen>
  );
}
