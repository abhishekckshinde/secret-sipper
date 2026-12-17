// Hands services to screens. Tests swap in fakes through the same provider.
import { createContext, useContext, type ReactNode } from 'react';
import { browserAlarm, type Alarm } from './alarm';
import { httpPartyGateway, type PartyGateway } from './partyGateway';
import { localPartyMemory, type PartyMemory } from './partyMemory';
import type { Random } from '../game/types';

export type Services = { parties: PartyGateway; memory: PartyMemory; alarm: Alarm; random: Random };

const defaults: Services = { parties: httpPartyGateway, memory: localPartyMemory, alarm: browserAlarm, random: Math.random };

const ServicesContext = createContext<Services>(defaults);

export function ServicesProvider({ value, children }: { value?: Partial<Services>; children: ReactNode }) {
  return <ServicesContext.Provider value={{ ...defaults, ...value }}>{children}</ServicesContext.Provider>;
}

export const useServices = () => useContext(ServicesContext);
