import { DOORS } from '../site/content';
import { DoorView } from './Door';

export default function Work() {
  return <DoorView index={DOORS.length - 1} />;
}
