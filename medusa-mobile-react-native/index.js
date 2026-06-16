/**
 * @format
 */

import 'react-native-url-polyfill/auto';

import {AppRegistry, LogBox} from 'react-native';
import {name as appName} from './app.json';

LogBox.ignoreLogs([
  'SafeAreaView has been deprecated and will be removed in a future release.',
  'Sending `onAnimatedValueUpdate` with no listeners registered.',
]);

if (__DEV__) {
  LogBox.ignoreAllLogs(true);
}

const App = require('./app/app').default;

AppRegistry.registerComponent(appName, () => App);
