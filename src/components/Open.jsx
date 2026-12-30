import App from '../App.jsx';
import { loadExtra } from '../lib/extra';

// The start of the copy that sits behind Cloudflare's sign-in: no password, and words from extra/ join the wheel
// when they arrive. The wheel does not wait for them.
const extra = loadExtra();

export default function Open() {
  return <App extra={extra} />;
}
