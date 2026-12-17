import Phaser from 'phaser';

// The art is authored at 1 texel = 1 world pixel; the reference framing shows
// roughly 836x470 world pixels, i.e. 2x on a 1672x941 window.
const VIEW_W = 836;
const VIEW_H = 470;

function zoomFor(width, height, backdrop) {
  const raw = Math.min(height / VIEW_H, Math.max(width / VIEW_W, 1.25));
  const zoom = raw >= 1.8 ? Math.round(raw) : Math.round(raw * 4) / 4;
  return Phaser.Math.Clamp(backdrop ? zoom - (zoom >= 2 ? 0.5 : 0.25) : zoom, 1, 5);
}

/** Keeps framing consistent across viewports, preferring whole-number pixel scales. */
export function fitCameraZoom(scene, { backdrop = false } = {}) {
  const apply = () => scene.cameras.main?.setZoom(zoomFor(scene.scale.width, scene.scale.height, backdrop));
  apply();
  scene.scale.on(Phaser.Scale.Events.RESIZE, apply);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, apply));
}
