// Words shown to players when something goes wrong. One place, so they stay consistent.
export const OFFLINE_MESSAGE = "Couldn't reach the game. Check your connection and try again.";
export const PARTY_GONE_MESSAGE = 'That party has ended or the link is wrong.';
export const TOO_MANY_PARTIES_MESSAGE = 'Too many new parties from here. Try again in a bit.';
export const wrongPinMessage = (attemptsLeft: number) => `That's not it. ${attemptsLeft} ${attemptsLeft === 1 ? 'try' : 'tries'} left.`;
