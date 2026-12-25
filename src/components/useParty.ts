'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { Bank } from '@/lib/cards';
import { FALLBACK_BANK, fetchBank } from '@/lib/deckSource';
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  NAME_MAX,
  addPlayer,
  blankPlayers,
  deal,
  nameAll,
  removePlayer,
  swapCard,
  type DeckCard,
  type GiftResult,
  type Phase,
  type Player,
  type Settings,
} from '@/lib/game';
import { clearParty, loadParty, saveParty, type SavedParty } from '@/lib/storage';

export type Screen = 'home' | 'players' | 'mood' | 'game' | 'end';
export type Sheet = 'help' | 'menu' | null;

export interface TimerState {
  pos: number;
  cardId: string;
  /** Epoch ms when time runs out. */
  end: number;
  left: number;
}

export interface PartyState {
  screen: Screen;
  players: Player[];
  settings: Settings;
  deck: DeckCard[];
  pos: number;
  phase: Phase;
  guess: string | null;
  results: GiftResult[];
  dares: Record<string, number>;
  /** A saved party exists on this phone. */
  saved: boolean;
  sheet: Sheet;
  timer: TimerState | null;
  /** The late-arrival name being typed in the menu. */
  late: string;
  /** The card was just unwrapped: play the peel animation over it. */
  fresh: boolean;
  /** Bumped on every swap so the new text animates in. */
  swaps: number;
  /** Bumped on every celebration so the confetti restarts. */
  confetti: number;
  partying: boolean;
}

const DEFAULT_SETTINGS: Settings = { level: 'cheeky', gap: 3, gifts: true };
const DEFAULT_TABLE = 6;
const PEEL_MS = 1050;
const CONFETTI_MS = 3200;

/**
 * Ids are fixed for the first render so the prerendered HTML and the first
 * client render agree; fresh random ids come with the first "new party".
 */
const initialState: PartyState = {
  screen: 'home',
  players: Array.from({ length: DEFAULT_TABLE }, (_, i) => ({ id: `seat-${i}`, name: '' })),
  settings: DEFAULT_SETTINGS,
  deck: [],
  pos: 0,
  phase: 'wrapped',
  guess: null,
  results: [],
  dares: {},
  saved: false,
  sheet: null,
  timer: null,
  late: '',
  fresh: false,
  swaps: 0,
  confetti: 0,
  partying: false,
};

function toSaved(s: PartyState): SavedParty | null {
  if (s.screen !== 'game' && s.screen !== 'end') return null;
  if (!s.deck.length) return null;
  return {
    v: 3,
    screen: s.screen,
    players: s.players,
    settings: s.settings,
    deck: s.deck,
    pos: s.pos,
    phase: s.phase,
    guess: s.guess,
    results: s.results,
    dares: s.dares,
  };
}

/** Three short beeps and a buzz when a timed challenge runs out. */
function buzz(audio: AudioContext | null) {
  try {
    navigator.vibrate?.([250, 120, 250]);
  } catch {
    // Not every browser allows vibration.
  }
  if (!audio) return;
  try {
    [0, 0.28, 0.56].forEach((delay) => {
      const at = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.25, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(at);
      osc.stop(at + 0.24);
    });
  } catch {
    // Sound is a nice-to-have.
  }
}

/**
 * All party state and every action the screens can take. The rules live in
 * lib/game.ts; this hook only sequences them, persists the party and runs the
 * timers.
 */
export function useParty() {
  const [s, setS] = useState<PartyState>(initialState);
  const [bank, setBank] = useState<Bank>(FALLBACK_BANK);
  const peel = useRef<number | undefined>(undefined);
  const calm = useRef<number | undefined>(undefined);
  const audio = useRef<AudioContext | null>(null);

  const patch = useCallback(
    (next: Partial<PartyState> | ((prev: PartyState) => Partial<PartyState>)) => {
      setS((prev) => ({ ...prev, ...(typeof next === 'function' ? next(prev) : next) }));
    },
    []
  );

  // A saved party on this phone, and the live deck from D1.
  useEffect(() => {
    if (loadParty()) patch({ saved: true });
    const controller = new AbortController();
    fetchBank(controller.signal).then((live) => {
      if (live) setBank(live);
    });
    return () => controller.abort();
  }, [patch]);

  // Save after every change while a party is on.
  const saved = toSaved(s);
  const savedJson = saved ? JSON.stringify(saved) : null;
  useEffect(() => {
    if (savedJson) saveParty(JSON.parse(savedJson) as SavedParty);
  }, [savedJson]);

  // A new screen starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [s.screen, s.pos]);

  useEffect(
    () => () => {
      window.clearTimeout(peel.current);
      window.clearTimeout(calm.current);
    },
    []
  );

  const cheer = useCallback(() => {
    window.clearTimeout(calm.current);
    patch((prev) => ({ confetti: prev.confetti + 1, partying: true }));
    calm.current = window.setTimeout(() => patch({ partying: false }), CONFETTI_MS);
  }, [patch]);

  // Tick the challenge timer; the interval restarts each second with the new state.
  const { timer } = s;
  useEffect(() => {
    if (!timer || timer.left === 0) return;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
      if (left === timer.left) return;
      setS((prev) =>
        prev.timer?.end === timer.end ? { ...prev, timer: { ...prev.timer, left } } : prev
      );
      if (left === 0) {
        buzz(audio.current);
        cheer();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [timer, cheer]);

  const go = (screen: Screen) => patch({ screen, sheet: null });

  const next = () => {
    if (s.pos + 1 >= s.deck.length) {
      patch({ screen: 'end', fresh: false, timer: null });
      cheer();
      return;
    }
    patch((prev) => ({
      pos: prev.pos + 1,
      phase: 'wrapped',
      guess: null,
      fresh: false,
      timer: null,
    }));
  };

  const begin = () =>
    setS((prev) => {
      const players = nameAll(prev.players);
      return {
        ...prev,
        players,
        deck: deal(players, prev.settings, bank),
        pos: 0,
        phase: 'wrapped',
        guess: null,
        results: [],
        dares: {},
        timer: null,
        screen: 'game',
        saved: true,
        sheet: null,
      };
    });

  return {
    state: s,
    actions: {
      resume() {
        const party = loadParty();
        if (!party) return patch({ saved: false });
        patch({ ...party, sheet: null, timer: null, fresh: false });
      },
      newParty() {
        patch({ players: blankPlayers(DEFAULT_TABLE), settings: DEFAULT_SETTINGS });
        go('players');
      },
      goHome: () => go('home'),
      goPlayers: () => go('players'),
      goMood: () => go('mood'),
      fewer: () =>
        patch((prev) =>
          prev.players.length > MIN_PLAYERS ? { players: prev.players.slice(0, -1) } : {}
        ),
      more: () =>
        patch((prev) =>
          prev.players.length < MAX_PLAYERS
            ? { players: [...prev.players, ...blankPlayers(1)] }
            : {}
        ),
      rename: (id: string, name: string) =>
        patch((prev) => ({
          players: prev.players.map((p) =>
            p.id === id ? { ...p, name: name.slice(0, NAME_MAX) } : p
          ),
        })),
      drop: (id: string) =>
        patch((prev) =>
          prev.players.length > MIN_PLAYERS
            ? { players: prev.players.filter((p) => p.id !== id) }
            : {}
        ),
      setSettings: (change: Partial<Settings>) =>
        patch((prev) => ({ settings: { ...prev.settings, ...change } })),
      begin,
      unwrap() {
        patch((prev) => {
          const kind = prev.deck[prev.pos]?.kind;
          return {
            phase: kind === 'gift' ? 'guess' : kind === 'mission' ? 'hidden' : 'open',
            fresh: true,
          };
        });
        window.clearTimeout(peel.current);
        peel.current = window.setTimeout(() => patch({ fresh: false }), PEEL_MS);
      },
      reveal: () => patch({ phase: 'open' }),
      showAnswer: () => patch({ phase: 'answer' }),
      pickGuess: (id: string) => patch({ guess: id, phase: 'own' }),
      ownUp(santa: string | null) {
        patch((prev) => {
          const to = prev.deck[prev.pos]?.to;
          if (!to) return {};
          return { results: [...prev.results, { to, guess: prev.guess, santa }], phase: 'result' };
        });
        cheer();
      },
      startTimer(seconds: number, cardId: string) {
        try {
          const Ctx =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (Ctx) {
            audio.current ??= new Ctx();
            void audio.current.resume();
          }
        } catch {
          // No sound; the vibration and the ring still work.
        }
        patch((prev) => ({
          timer: { pos: prev.pos, cardId, end: Date.now() + seconds * 1000, left: seconds },
        }));
      },
      dareDone() {
        patch((prev) => {
          const to = prev.deck[prev.pos]?.to;
          return to ? { dares: { ...prev.dares, [to]: (prev.dares[to] ?? 0) + 1 } } : {};
        });
        cheer();
        next();
      },
      next,
      swap: () =>
        patch((prev) => ({
          deck: swapCard(prev.deck, prev.pos, bank, prev.settings.level),
          timer: null,
          fresh: false,
          swaps: prev.swaps + 1,
        })),
      openHelp: () => patch({ sheet: 'help' }),
      openMenu: () => patch({ sheet: 'menu' }),
      closeSheet: () => patch({ sheet: null }),
      typeLate: (late: string) => patch({ late: late.slice(0, NAME_MAX) }),
      addLate: () =>
        patch((prev) => {
          const out = addPlayer(prev.late, prev.players, prev.deck, prev.settings, bank);
          return out ? { ...out, late: '' } : {};
        }),
      removeLate: (id: string) =>
        patch((prev) => {
          const out = removePlayer(id, prev.players, prev.deck, prev.pos, prev.results);
          if (!out) return {};
          return {
            players: out.players,
            deck: out.deck,
            results: out.results,
            ...(out.hitCurrent ? { phase: 'wrapped' as const, guess: null, timer: null } : {}),
            ...(out.finished ? { screen: 'end' as const, sheet: null } : {}),
          };
        }),
      finish() {
        patch({ screen: 'end', sheet: null, timer: null });
        cheer();
      },
      again: () =>
        patch((prev) => ({
          deck: deal(prev.players, prev.settings, bank),
          pos: 0,
          phase: 'wrapped',
          guess: null,
          results: [],
          dares: {},
          timer: null,
          screen: 'game',
        })),
      wipe() {
        clearParty();
        patch({
          ...initialState,
          players: blankPlayers(DEFAULT_TABLE),
        });
      },
    },
  };
}

export type PartyActions = ReturnType<typeof useParty>['actions'];
