import { addons, types } from '@storybook/manager-api';
import { Panel } from './components/Panel';

addons.register('tpt-accessfix', (api) => {
  addons.add('tpt-accessfix/panel', {
    title: 'Accessibility',
    type: types.PANEL,
    render: ({ active, key }) => Panel({ active, key, api }),
    paramKey: 'a11y',
  });
});
