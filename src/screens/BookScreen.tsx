import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Image,
  Keyboard,
  KeyboardEvent,
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import PageGridInput from '../components/PageGridInput';
import {FONT_FAMILY, LINE_HEIGHT_FACTOR, PAGE_PADDING, TOTAL_PAGES} from '../constants';
import {loadPages, loadTotalPages, savePages, saveTotalPages} from '../storage';
import {playSound, SFX} from '../sounds';
import BACKWARD from '../assets/page_backward.png';
import BACKWARD_HIGHLIGHTED from '../assets/page_backward_highlighted.png';
import FORWARD from '../assets/page_forward.png';
import FORWARD_HIGHLIGHTED from '../assets/page_forward_highlighted.png';

const SHEET_W = 146;
const SHEET_H = 180;
const SHEET_ASPECT = SHEET_W / SHEET_H;
const FONT_SCALE = 0.9;
const ARROW_SCALE = 1.2;

export default function BookScreen() {
  const insets = useSafeAreaInsets();
  const windowSize = useWindowDimensions();
  const [layout, setLayout] = useState<{width: number; height: number} | null>(
    null,
  );
  const availableWidth = layout?.width ?? windowSize.width;
  const availableHeight = layout?.height ?? windowSize.height;
  const [pages, setPages] = useState<string[] | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadPages().then(loaded => setPages(loaded));
    loadTotalPages().then(loaded => setTotalPages(loaded));
  }, []);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = (event: KeyboardEvent) =>
      setKeyboardHeight(event.endCoordinates.height);
    const onHide = () => setKeyboardHeight(0);
    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // With edge-to-edge enforced (targetSdk >= 35) `adjustResize` no longer
  // shrinks the window, so the keyboard just overlays the view. Android keyboard
  // events already exclude the navigation bar (which the SafeAreaView also
  // excludes), while iOS reports the full height including the home indicator.
  const keyboardOverlap = useMemo(() => {
    if (keyboardHeight <= 0) {
      return 0;
    }
    return Platform.OS === 'ios'
      ? Math.max(0, keyboardHeight - insets.bottom)
      : keyboardHeight;
  }, [keyboardHeight, insets.bottom]);

  const scheduleSave = useCallback((next: string[]) => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }
    saveTimer.current = setTimeout(() => {
      savePages(next);
    }, 500);
  }, []);

  const updatePage = useCallback(
    (page: number, text: string) => {
      setPages(prev => {
        if (!prev || prev[page] === text) {
          return prev;
        }
        const next = [...prev];
        next[page] = text;
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave],
  );

  const flipSound = useCallback(() => {
    const sounds = SFX.pageFlip;
    playSound(sounds[Math.floor(Math.random() * sounds.length)]);
  }, []);

  const goTo = useCallback(
    (page: number) => {
      if (page < 0 || page >= TOTAL_PAGES) {
        return;
      }
      flipSound();
      setCurrentPage(page);
    },
    [flipSound],
  );

  const goNext = useCallback(() => {
    if (currentPage >= TOTAL_PAGES - 1) {
      return;
    }
    if (currentPage + 1 >= totalPages) {
      const nextTotal = Math.min(TOTAL_PAGES, currentPage + 2);
      setTotalPages(nextTotal);
      saveTotalPages(nextTotal);
    }
    goTo(currentPage + 1);
  }, [currentPage, goTo, totalPages]);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const {width: w, height: h} = event.nativeEvent.layout;
    setLayout(prev =>
      prev && Math.abs(prev.width - w) < 0.5 && Math.abs(prev.height - h) < 0.5
        ? prev
        : {width: w, height: h},
    );
  }, []);

  const sheetWidth = useMemo(() => {
    const fitWidth = availableWidth - 32;
    const usableHeight = Math.max(0, availableHeight - keyboardOverlap);
    const fitHeight = usableHeight - 32;
    return Math.max(
      120,
      Math.min(fitWidth, fitHeight * SHEET_ASPECT),
    );
  }, [availableWidth, availableHeight, keyboardOverlap]);

  const fontSize = useMemo(() => {
    const innerWidth =
      sheetWidth * (SHEET_W - PAGE_PADDING.left - PAGE_PADDING.right) / SHEET_W;
    const innerHeight =
      sheetWidth * (SHEET_H - PAGE_PADDING.top - PAGE_PADDING.bottom) / SHEET_W;
    const byWidth = innerWidth / 19 / (720 / 1080);
    const byHeight = innerHeight / 14 / LINE_HEIGHT_FACTOR;
    const fitted = Math.min(byWidth, byHeight) * FONT_SCALE;
    return Math.max(8, Math.min(26, Math.floor(fitted)));
  }, [sheetWidth]);

  if (!pages) {
    return (
      <SafeAreaView style={styles.loading}>
        <Text style={styles.loadingText}>Cargando libro…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <View
        style={[styles.sheetWrap, {paddingBottom: keyboardOverlap}]}
        onLayout={onLayout}>
        <View
          style={[
            styles.sheet,
            {width: sheetWidth, height: sheetWidth / SHEET_ASPECT},
          ]}>
          <PageGridInput
            page={currentPage}
            text={pages[currentPage]}
            editable
            onChangeText={updatePage}
            onFocusPage={setCurrentPage}
            fontSize={fontSize}
          />
          <Text
            style={[styles.pageCounter, {fontSize}]}
            accessibilityRole="text"
            accessibilityLiveRegion="polite"
            pointerEvents="none">
            page {currentPage + 1} of {totalPages}
          </Text>
          <View
            style={[styles.navRow, {paddingHorizontal: sheetWidth * 0.14}]}
            pointerEvents="box-none">
            {currentPage > 0 ? (
              <Pressable
                onPress={() => goTo(currentPage - 1)}
                accessibilityRole="button"
                accessibilityLabel="Página anterior">
                {({pressed, hovered}: {pressed: boolean; hovered?: boolean}) => (
                  <Image
                    source={
                      hovered || pressed ? BACKWARD_HIGHLIGHTED : BACKWARD
                    }
                    style={styles.arrow}
                  />
                )}
              </Pressable>
            ) : (
              <View style={styles.arrowSpacer} />
            )}
            <Pressable
              onPress={goNext}
              disabled={currentPage === TOTAL_PAGES - 1}
              accessibilityRole="button"
              accessibilityLabel="Página siguiente">
              {({pressed, hovered}: {pressed: boolean; hovered?: boolean}) => (
                <Image
                  source={hovered || pressed ? FORWARD_HIGHLIGHTED : FORWARD}
                  style={[
                    styles.arrow,
                    currentPage === TOTAL_PAGES - 1 && styles.arrowDisabled,
                  ]}
                />
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Platform.OS === 'android' ? '#000' : 'transparent',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: FONT_FAMILY,
    color: '#3d2f1e',
    fontSize: 16,
  },
  close: {
    fontFamily: FONT_FAMILY,
    color: '#d9c69a',
    fontSize: 14,
  },
  sheetWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    overflow: 'hidden',
  },
  pageCounter: {
    position: 'absolute',
    zIndex: 10,
    top: 32,
    right: 50,
    paddingTop: 4,
    paddingRight: 10,
    fontFamily: FONT_FAMILY,
    color: '#000',
  },
  navRow: {
    position: 'absolute',
    zIndex: 10,
    left: 0,
    right: 0,
    bottom: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  arrow: {
    width: 46 * ARROW_SCALE,
    height: 26 * ARROW_SCALE,
    resizeMode: 'contain',
  },
  arrowDisabled: {
    opacity: 0.35,
  },
  arrowSpacer: {
    width: 46 * ARROW_SCALE,
    height: 26 * ARROW_SCALE,
  },
  pageLabel: {
    fontFamily: FONT_FAMILY,
    color: '#f3e6c4',
    fontSize: 14,
  },
});
