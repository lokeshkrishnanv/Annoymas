import { useChaosEngine } from '../core/engine';
import { ControlRendererContext } from '../rooms/kit';
import { trollControlRenderer } from '../ui/trollRenderer';
import { mountGallery } from './GalleryShell';
import ColophonRoute from '../rooms/colophon/Route';
import FinaleRoute from '../rooms/finale/Route';
import RecordsRoute from '../rooms/records/Route';

/* Dev harness: the three wired routes on the real engine, without the shell. ?room=records|colophon|finale */
const room = new URLSearchParams(location.search).get('room') ?? 'records';

function Harness() {
  useChaosEngine();
  const Route = room === 'colophon' ? ColophonRoute : room === 'finale' ? FinaleRoute : RecordsRoute;
  return (
    <ControlRendererContext.Provider value={trollControlRenderer}>
      <Route />
    </ControlRendererContext.Provider>
  );
}

mountGallery(`Wired: ${room}`, <Harness />);
