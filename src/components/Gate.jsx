import { useEffect, useState } from 'react';
import { canUnlock, remember, remembered, unlock } from '../lib/vault';

const art = (p) => import.meta.env.BASE_URL + 'genie/' + p;
const OFFLINE = "That worked, but the app didn't load. Check your connection and try again.";

// Nothing of the app itself is fetched until the lock opens.
const loadApp = () => import('../App.jsx').then((m) => m.default);

export default function Gate() {
  const [app, setApp] = useState(null); // { App, vaultKey } once open
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [stay, setStay] = useState(true);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    let gone = false;
    (async () => {
      const vaultKey = await remembered();
      if (vaultKey) {
        try {
          const App = await loadApp();
          if (!gone) setApp({ App, vaultKey });
          return;
        } catch (err) {
          console.error(err);
          if (!gone) setProblem("The app didn't load. Check your connection, then close and reopen it.");
        }
      }
      if (!gone) setChecking(false);
    })();
    return () => { gone = true; };
  }, []);

  if (app) return <app.App vaultKey={app.vaultKey} />;
  if (checking) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (busy || !password.trim()) return;
    setBusy(true);
    setProblem(null);
    setWrong(false);
    try {
      const vaultKey = await unlock(password);
      if (!vaultKey) {
        setWrong(true);
        setProblem("That's not it. Try again.");
        setBusy(false);
        return;
      }
      const App = await loadApp();
      if (stay) await remember(vaultKey);
      window.scrollTo(0, 0); // iOS can leave the page nudged up after the keyboard closes
      setApp({ App, vaultKey });
    } catch (err) {
      console.error(err);
      setProblem(OFFLINE);
      setBusy(false);
    }
  };

  return (
    <main className="gate no-scrollbar">
      <form className="gate-form" onSubmit={submit}>
        <img src={art(wrong ? 'shock.webp' : 'rest.png')} alt="" draggable="false" width="190" height="190" />
        <h1>Evan's Game Genie</h1>
        {canUnlock() ? (
          <>
            {/* gives password managers a name to save the password under */}
            <input type="text" name="username" autoComplete="username" value="evan" readOnly hidden />
            <label htmlFor="gate-password">Password</label>
            <div className="gate-field">
              <input
                id="gate-password" name="password" type={show ? 'text' : 'password'} value={password}
                onChange={(e) => { setPassword(e.target.value); setProblem(null); setWrong(false); }}
                autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck="false" enterKeyHint="go"
                aria-invalid={wrong} aria-describedby="gate-problem"
              />
              <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label="Show password">{show ? 'Hide' : 'Show'}</button>
            </div>
            <div id="gate-problem" className="gate-problem" role="alert">{problem}</div>
            <label className="gate-stay">
              <input type="checkbox" checked={stay} onChange={(e) => setStay(e.target.checked)} />
              Stay unlocked on this phone
            </label>
            <button type="submit" className="gate-open" disabled={busy}>{busy ? 'Opening…' : 'Open'}</button>
          </>
        ) : (
          <p role="alert">This browser can't unlock the app here. Open it from its https:// address.</p>
        )}
      </form>
    </main>
  );
}
