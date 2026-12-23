import { Link } from 'react-router-dom';
import { Intro } from '../site/Room';

export default function NotFound() {
  return (
    <Intro label="404" title="This page does not exist">
      <p>The link may be old or mistyped.</p>
      <Link className="live-btn" to="/">Back to home</Link>
    </Intro>
  );
}
