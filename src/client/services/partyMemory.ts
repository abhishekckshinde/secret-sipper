// Remembers this phone's most recent party, so the home page can offer "Resume".

export interface PartyMemory {
  last(): string | null;
  remember(id: string): void;
  forget(id?: string): void;
}

const KEY = 'secret-sipper-last-party';

export const localPartyMemory: PartyMemory = {
  last: () => { try { return localStorage.getItem(KEY); } catch { return null; } },
  remember: (id) => { try { localStorage.setItem(KEY, id); } catch { /* private browsing */ } },
  forget: (id) => {
    try { if (!id || localStorage.getItem(KEY) === id) localStorage.removeItem(KEY); } catch { /* private browsing */ }
  },
};
