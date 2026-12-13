import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import WebView, {WebViewMessageEvent} from 'react-native-webview';
import {LINE_HEIGHT_FACTOR} from '../constants';
import {buildHtml} from '../pageEditorHtml';

type Props = {
  page: number;
  text: string;
  editable: boolean;
  onChangeText: (page: number, text: string) => void;
  onFocusPage: (page: number) => void;
  fontSize: number;
};

const FONT_URL = 'file:///android_asset/fonts/Monocraft.ttf';
const PAGE_URL = 'file:///android_asset/images/book.png';

export default function PageGridInput({
  page,
  text,
  editable,
  onChangeText,
  onFocusPage,
  fontSize,
}: Props) {
  const webViewRef = useRef<WebView<{}>>(null);
  const lastSynced = useRef({page: -1, text: ''});
  const loaded = useRef(false);
  const [initialFontSize] = useState(fontSize);
  const html = useMemo(
    () => buildHtml({fontSize: initialFontSize, fontUrl: FONT_URL, pageUrl: PAGE_URL}),
    [initialFontSize],
  );

  const send = useCallback((payload: object) => {
    const json = JSON.stringify(payload);
    webViewRef.current?.injectJavaScript(
      `window.postMessage(${JSON.stringify(json)}, '*'); true;`,
    );
  }, []);

  const sendConfig = useCallback(() => {
    send({type: 'config', fontSize, lineHeight: Math.round(fontSize * LINE_HEIGHT_FACTOR)});
  }, [fontSize, send]);

  useEffect(() => {
    if (loaded.current) {
      sendConfig();
    }
  }, [sendConfig]);

  const handleLoad = useCallback(() => {
    loaded.current = true;
    sendConfig();
    lastSynced.current = {page, text};
    send({type: 'setText', text: text.replace(/ +$/, '')});
    send({type: 'readonly', value: !editable});
    if (editable) {
      send({type: 'focus'});
    }
  }, [editable, page, send, sendConfig, text]);

  useEffect(() => {
    const synced = lastSynced.current;
    if (synced.page === page && synced.text === text) {
      return;
    }
    lastSynced.current = {page, text};
    send({type: 'setText', text: text.replace(/ +$/, '')});
    if (editable) {
      send({type: 'focus'});
    }
  }, [editable, page, send, sendConfig, text]);

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data.type === 'change') {
          lastSynced.current = {page, text: data.text};
          onChangeText(page, data.text);
        }
      } catch {}
    },
    [onChangeText, page],
  );

  return (
    <View style={styles.container} onTouchStart={() => onFocusPage(page)}>
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{html}}
        onLoadEnd={handleLoad}
        onMessage={handleMessage}
        style={styles.webview}
        containerStyle={styles.webview}
        keyboardDisplayRequiresUserAction={false}
        hideKeyboardAccessoryView
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        overScrollMode="never"
        androidLayerType="hardware"
        mixedContentMode="always"
        allowFileAccess
        allowFileAccessFromFileURLs
        allowUniversalAccessFromFileURLs
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    backgroundColor: 'transparent',
  },
});
