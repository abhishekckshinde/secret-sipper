import clinkingGlasses from '../../assets/clinking-glasses.svg';
import { FloatingGift } from '../FloatingGift';
import './HomeIllustration.css';

/** Three floating gifts and two glasses clinking. Decoration only. */
export function HomeIllustration() {
  return (
    <div aria-hidden="true" className="home-art">
      <FloatingGift colour="lilac" />
      <FloatingGift colour="peach" />
      <FloatingGift colour="pink" />
      <img src={clinkingGlasses} alt="" className="home-art__glasses" />
    </div>
  );
}
