import React from 'react';
import ReactTestRenderer, {ReactTestInstance} from 'react-test-renderer';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {UC01} from '../../constants/messages';
import {RegisterScreen} from './RegisterScreen';

type Props = React.ComponentProps<typeof RegisterScreen>;
const navigation = {navigate: jest.fn(), reset: jest.fn()} as unknown as Props['navigation'];
const route = {key: 'Register', name: 'Register'} as Props['route'];
const metrics = {frame: {x: 0, y: 0, width: 390, height: 844}, insets: {top: 0, left: 0, right: 0, bottom: 0}};

async function render() {
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<SafeAreaProvider initialMetrics={metrics}><RegisterScreen navigation={navigation} route={route} /></SafeAreaProvider>);
  });
  return tree;
}

const byRole = (tree: ReactTestRenderer.ReactTestRenderer, role: string, label: string): ReactTestInstance =>
  tree.root.find(node => node.props.accessibilityRole === role && node.props.accessibilityLabel === label && typeof node.props.onPress === 'function');

describe('RegisterScreen (UC-01 A4)', () => {
  it('keeps Create Account disabled and shows M9 until the privacy notice is accepted', async () => {
    const tree = await render();
    expect(byRole(tree, 'button', 'Create Account').props.accessibilityState).toMatchObject({disabled: true});
    expect(JSON.stringify(tree.toJSON())).toContain(UC01.M9);

    await ReactTestRenderer.act(async () => byRole(tree, 'checkbox', 'I have read and accept the Privacy Notice').props.onPress());

    expect(byRole(tree, 'button', 'Create Account').props.accessibilityState).toMatchObject({disabled: false});
    expect(JSON.stringify(tree.toJSON())).not.toContain(UC01.M9);
  });
});
