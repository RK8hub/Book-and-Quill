import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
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

const BRIDGE =
  "<script>window.ReactNativeWebView = {postMessage: function (msg) { window.parent.postMessage(msg, '*'); }};</script>";

const IFRAME_STYLE: React.CSSProperties = {
  border: 'none',
  width: '100%',
  height: '100%',
  backgroundColor: 'transparent',
};

export default function PageGridInput({
  page,
  text,
  editable,
  onChangeText,
  onFocusPage,
  fontSize,
}: Props) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const lastSynced = useRef({page: -1, text: ''});
  const loaded = useRef(false);
  const [initialFontSize] = useState(fontSize);
  const html = useMemo(
    () =>
      buildHtml({
        fontSize: initialFontSize,
        fontUrl: 'fonts/Monocraft.ttf',
        pageUrl: 'images/book.png',
      }).replace('<body>', `<body>${BRIDGE}`),
    [initialFontSize],
  );

  const send = useCallback((payload: object) => {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify(payload), '*');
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

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) {
        return;
      }
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'change') {
          lastSynced.current = {page, text: data.text};
          onChangeText(page, data.text);
        }
      } catch {}
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onChangeText, page]);

  return (
    <View style={styles.container} onTouchStart={() => onFocusPage(page)}>
      <iframe
        ref={frameRef}
        srcDoc={html}
        scrolling="no"
        onLoad={handleLoad}
        style={IFRAME_STYLE}
        title={`Página ${page + 1}`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
