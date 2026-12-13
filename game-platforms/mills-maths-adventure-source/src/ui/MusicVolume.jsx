import { useUI } from "./effects/uiStore.js";
import { Bi } from "../i18n/i18n.jsx";

/** Music volume slider (⚙ menu + title Options). A range input counts as a
 *  typing target, so arrow keys on it never walk the explorer. */
export default function MusicVolume({ className = "" }) {
  const vol = useUI((s) => s.musicVolume);
  const setVol = useUI((s) => s.setMusicVolume);
  const pct = Math.round(vol * 100);
  const icon = pct === 0 ? "🔈" : pct < 50 ? "🔉" : "🔊";
  return (
    <label className={`music-volume ${className}`}>
      <span className="music-volume-name"><Bi>Music volume</Bi></span>
      <span className="music-volume-ctl">
        <span className="music-volume-icon" aria-hidden="true">{icon}</span>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={pct}
          aria-label="Music volume"
          onChange={(e) => setVol(Number(e.target.value) / 100)}
          onKeyUp={(e) => e.stopPropagation()}
        />
      </span>
    </label>
  );
}
