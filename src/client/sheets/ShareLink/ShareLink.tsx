import { useState } from 'react';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import './ShareLink.css';

const COPIED_FOR_MS = 2500;

/** Shows the party link with a button to share or copy it. */
export function ShareLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;

  async function share() {
    try {
      if (canShare) return await navigator.share({ title: 'Secret Sipper', text: 'Join our Secret Sipper party. Ask the host for the PIN.', url: link });
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_FOR_MS);
    } catch { /* cancelled */ }
  }

  return (
    <Notice className="share-link">
      <span className="share-link__title">Party link</span>
      <span className="share-link__url">{link.replace(/^https?:\/\//, '')}</span>
      <Button variant="secondary" onClick={share}>{copied ? 'Link copied' : canShare ? 'Share the link' : 'Copy the link'}</Button>
      <span className="share-link__note">Friends open it on their phone and type the PIN to join. Anyone with the link still needs the PIN.</span>
    </Notice>
  );
}
