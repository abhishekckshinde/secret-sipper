import { Button } from '../Button';
import './BackButton.css';

export function BackButton({ onClick }: { onClick: () => void }) {
  return <Button variant="link" className="back-button" onClick={onClick}>Back</Button>;
}
