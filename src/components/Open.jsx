import { useEffect, useState } from 'react';
import App from '../App.jsx';
import { loadExtra } from '../lib/extra';

// The start of the copy that sits behind Cloudflare's sign-in: no password, and words from extra/ join the wheel.
export default function Open() {
  const [extra, setExtra] = useState(null);
  useEffect(() => {
    let gone = false;
    loadExtra().then((list) => { if (!gone) setExtra(list); });
    return () => { gone = true; };
  }, []);
  return extra ? <App extra={extra} /> : null;
}
