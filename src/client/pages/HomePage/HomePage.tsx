import { useState } from 'react';
import { paths, navigate } from '../../router';
import { HomeScreen } from '../../screens/HomeScreen';
import { useServices } from '../../services/ServicesContext';
import { HelpSheet } from '../../sheets/HelpSheet';

export function HomePage({ notice }: { notice?: string }) {
  const { memory } = useServices();
  const [helpOpen, setHelpOpen] = useState(false);
  const lastParty = memory.last();

  return (
    <>
      <HomeScreen
        canResume={!!lastParty}
        notice={notice}
        onStart={() => navigate(paths.newParty)}
        onResume={() => lastParty && navigate(paths.party(lastParty))}
        onHelp={() => setHelpOpen(true)}
      />
      {helpOpen && <HelpSheet onClose={() => setHelpOpen(false)} />}
    </>
  );
}
