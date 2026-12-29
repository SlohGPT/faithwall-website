import { useCallback, useEffect, useRef, useState } from 'react';
import en from '../../data/i18n/en/app-demo.json';
import { useCopy } from '../../i18n/LangContext';

export interface DemoVerse {
  ref: string;
  text: string;
}
export type Page =
  | { name: 'home' }
  | { name: 'choose' }
  | { name: 'list'; list: number }
  | { name: 'write' }
  | { name: 'picked'; verse: DemoVerse; from: Page }
  | { name: 'edit'; verse: DemoVerse; draft: DemoVerse; from: Page };

/** What the drawn app shows and which verse is on the Lock Screen beside it. Nothing is stored or sent. */
export function useAppDemo() {
  const copy = useCopy('app-demo', en);
  const [verse, setVerse] = useState<DemoVerse>(copy.start);
  const [page, show] = useState<Page>({ name: 'choose' });
  const [justSet, setJustSet] = useState(false);
  const [hint, setHint] = useState(false);
  // On a phone-sized page the two iPhones share one place; this says which one is in front.
  const [front, setFront] = useState<'app' | 'lock'>('app');
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const setPage = useCallback((p: Page) => {
    setHint(false);
    show(p);
  }, []);
  const save = useCallback(
    (v: DemoVerse) => {
      setVerse(v);
      setJustSet(true);
      setPage({ name: 'home' });
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setFront('lock'), 1100);
    },
    [setPage],
  );
  const change = useCallback(() => {
    window.clearTimeout(timer.current);
    setFront('app');
    setPage({ name: 'choose' });
  }, [setPage]);
  const onlyInApp = useCallback(() => setHint(true), []);
  return { verse, page, setPage, justSet, front, save, change, hint, onlyInApp };
}
export type AppDemoState = ReturnType<typeof useAppDemo>;
