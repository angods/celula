"""Cuenta trabajo enviado a WebGL2, no FPS ni tiempo de GPU.

Uso: python tests/webgl_cost.py [directorio-de-la-version-a-medir]
No modifica la aplicación ni usa la red: normaliza el corte y salta la animación
de entrada en la instancia temporal de Chromium. La cámara queda en su posición
de inicio. Cuenta también los pases de posprocesado y las instancias.
"""
import json
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


PROBE = """
(() => {
  // renderer.info se reinicia por pase en el compositor de three.js.
  // Contamos directamente el trabajo de dibujo de un cuadro completo.
  let measuring = false, calls = 0, triangles = 0, points = 0;
  const gl2 = WebGL2RenderingContext.prototype;
  for (const op of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
    const original = gl2[op];
    const countIndex = op.includes('Elements') ? 1 : 2;
    const instanced = op.includes('Instanced');
    gl2[op] = function (...args) {
      if (measuring) {
        calls++;
        const count = args[countIndex] * (instanced ? args.at(-1) : 1);
        if (args[0] === this.TRIANGLES) triangles += count / 3;
        if (args[0] === this.POINTS) points += count;
      }
      return original.apply(this, args);
    };
  }

  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = callback => raf(now => {
    if (!window.__cell?.cells.euk || window.sceneProfile) return callback(now);
    const {renderer, cells, camera, S, THREE} = window.__cell;
    // Ambas revisiones exponen sus sondas al cargar el modelo.
    Object.assign(cells.euk, {vis: 1, delay: 0, cutT: 1});
    S.rot = false;
    calls = triangles = points = 0;
    measuring = true;
    try { callback(now); } finally { measuring = false; }
    if (calls && cells.euk.group.visible) {
      const gl = renderer.getContext();
      window.sceneProfile = {
        three: THREE.REVISION, calls, triangles, points,
        viewport: [innerWidth, innerHeight], dpr: devicePixelRatio,
        buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
        geometries: renderer.info.memory.geometries,
        models: Object.keys(cells), camera: camera.position.toArray(),
        cut: cells.euk.cutT, glError: gl.getError()
      };
    }
  });
})();
"""


def profile(browser, root, width, height, dpr):
    page = browser.new_page(
        viewport={"width": width, "height": height},
        device_scale_factor=dpr, is_mobile=dpr > 1, has_touch=dpr > 1,
        offline=True, reduced_motion="reduce",
    )
    try:
        page.add_init_script(PROBE)
        page.goto((root / "celula.html").as_uri())
        page.wait_for_function("window.sceneProfile || window.__failed", polling=100, timeout=90_000)
        stats = page.evaluate("window.sceneProfile")
        assert stats and stats["cut"] == 1 and not stats["glError"], stats
        print(json.dumps({"browser": browser.version, **stats}, ensure_ascii=False))
    finally:
        page.context.close()


if __name__ == "__main__":
    directory = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_BIN"),
            args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        )
        try:
            profile(chromium, directory, 1280, 800, 1)
            profile(chromium, directory, 390, 844, 2)
        finally:
            chromium.close()
