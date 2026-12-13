import {AppRegistry} from 'react-native';
import App from '../src/App';

type RunApplicationOptions = Parameters<typeof AppRegistry.runApplication>[1];

AppRegistry.registerComponent('BookAndQuill', () => App);

const rootTag = document.getElementById('root');
if (rootTag) {
  AppRegistry.runApplication('BookAndQuill', {
    rootTag: rootTag as unknown as RunApplicationOptions['rootTag'],
    initialProps: {},
  });
}
