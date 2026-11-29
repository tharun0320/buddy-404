// Stage 1F — reusable room hotspot wiring.
// A hotspot is a native <button data-hotspot="…" data-hotspot-event="…">, so mouse,
// touch, Enter and Space all arrive as one "click". We re-dispatch it as the
// documented custom event (e.g. "buddy:terminal-requested"), bubbling from the button.
export function initRoomHotspots(root = document) {
  const onClick = (event) => {
    const button = event.target.closest('[data-hotspot-event]');
    // hidden = deferred hotspot (geometry kept, feature not shipped yet): never dispatch
    if (!button || !root.contains(button) || button.disabled || button.hidden) return;
    button.dispatchEvent(
      new CustomEvent(button.dataset.hotspotEvent, {
        bubbles: true,
        detail: {
          hotspot: button.dataset.hotspot,
          // detail === 0 means the click came from the keyboard (Enter/Space)
          input: event.detail === 0 ? 'keyboard' : 'pointer',
        },
      }),
    );
  };
  root.addEventListener('click', onClick);
  return () => root.removeEventListener('click', onClick);
}
