// Keyboard/mouse input and trusted Web Audio unlock.
const mp = (s) => Object.fromEntries(s.split(',').map((kv) => kv.split(':')));
const H = mp([
  'KeyW:forward,ArrowUp:forward,KeyS:backward,ArrowDown:backward,KeyA:left',
  'ArrowLeft:left,KeyD:right,ArrowRight:right,Space:brake,ShiftLeft:sprint,ShiftRight:sprint',
].join(','));
const A = mp([
  'KeyE:dismount,KeyG:glider,KeyM:atlas,Tab:atlas,KeyO:outpost,KeyF:winch,KeyC:chains',
  'KeyP:plow,KeyV:vault,Digit1:choice1,Digit2:choice2,Digit3:choice3,Enter:confirm,Escape:escape',
].join(','));

export function createInputController(el, onAct, onGest) {
  const held = { forward: false, backward: false, left: false, right: false, brake: false, sprint: false };
  let ok = false;
  const wake = (e) => { if (!ok && (!e || e.isTrusted)) { ok = true; onGest?.(); } };
  const down = (e) => {
    wake(e);
    if (H[e.code]) { held[H[e.code]] = true; if (e.code[0] === 'A' || e.code === 'Space') e.preventDefault(); }
    if (A[e.code] && !e.repeat) { if (e.code === 'Tab') e.preventDefault(); onAct?.(A[e.code], e); }
  };
  const up = (e) => { if (H[e.code]) held[H[e.code]] = false; };
  const clr = () => Object.keys(held).forEach((k) => { held[k] = false; });
  addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', clr);
  (el || window).addEventListener('pointerdown', wake, { passive: true });
  return { held, setVirtualHold: (k, v) => { if (k in held) held[k] = !!v; }, triggerAction: (a) => onAct?.(a, null) };
}
