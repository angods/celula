"""Regresiones de continuidad y encuadre geométrico (Chromium/Playwright sin red).

Corre desde index.html con el mismo navegador que smoke.py. No depende de
comparar píxeles ni de que los tiempos de una GPU coincidan con los de otra.
"""
import math
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ENTRY = (Path(__file__).resolve().parents[1] / "index.html").as_uri()


# La misma relación geométrica se comprueba desde direcciones diferentes y
# durante la oscilación, para no confundir proximidad visual con solape.
CHECK_JOINTS = """
({key, time, angle, cut}) => {
  const {THREE, cells, scene, renderer} = window.__cell;
  const model = cells[key];
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  scene.updateMatrixWorld(true);
  model.cutters.forEach(k => k.set(cut ? 1 : 0, model.group));
  for (const tick of model.tick) tick(time, 0);
  scene.updateMatrixWorld(true);
  const pieces = id => model.parts.get(id).meshes;
  const isPro = key === 'pro';
  const [mount, hook, filament] = isPro ? pieces('flagelo') :
    [pieces('varilla')[0], pieces('gancho')[0], pieces('filamento')[0]];
  const root = isPro ? mount.localToWorld(V(-0.075, 0.062, 0)) :
    hook.localToWorld(V(0, 4.32, 0));
  const tip = filament.localToWorld(filament.geometry.parameters.path.getPointAt(0));
  // La sonda cruza la unión, no sigue el eje longitudinal de un tubo abierto.
  const normal = (isPro ? V(0.07, Math.cos(angle), Math.sin(angle)) :
    V(Math.cos(angle), 0.17, Math.sin(angle))).normalize();
  const radius = isPro ? 0.45 : 1.8;

  function encloses(mesh, point) {
    const side = mesh.material.side;
    mesh.material.side = THREE.DoubleSide;
    const ray = new THREE.Raycaster(point.clone().addScaledVector(normal, radius),
      normal.clone().negate(), 0, radius * 2);
    const distances = ray.intersectObject(mesh).map(hit => hit.distance - radius);
    mesh.material.side = side;
    return distances.some(t => t < -1e-6) && distances.some(t => t > 1e-6);
  }

  return {
    fixedMount: !isPro || mount.parent === model.group,
    attachedHook: encloses(mount,root) && encloses(hook,root),
    connectedTip: encloses(hook,tip),
    noGlError: renderer.getContext().getError() === 0,
  };
}
"""


CHECK_ER = """
() => {
  const {S, cells} = window.__cell;
  const model = cells[S.cell];
  const buffer = model.parts.get('rer').meshes[0].geometry.attributes.position;
  const occupied = new Set();
  for (let i = 0; i < buffer.count; i++) {
    const x = buffer.getX(i), z = buffer.getZ(i);
    const fullTurn = 2 * Math.PI;
    const angle = (Math.atan2(z, x) + fullTurn) % fullTurn;
    occupied.add(Math.floor(24 * angle / fullTurn));
  }
  // Conservamos una envoltura completa y un conjunto de cisternas localizado.
  // No fijamos posición, tamaño ni número de capas del esquema.
  const envelopeId = S.cell === 'nuc' ? 'membext' : 'nucleo';
  const envelope = model.parts.get(envelopeId).meshes[0].geometry.boundingSphere;
  return {occupied: occupied.size, shell: !!envelope && envelope.radius > 1};
}
"""

CHECK_FRAMING = """
() => {
  const {THREE, S, cells, camera, controls} = window.__cell;
  const mesh = cells[S.cell].parts.get('rer').meshes[0];
  const geometry = mesh.geometry.attributes.position;
  const testCamera = camera.clone();
  const distance = camera.position.distanceTo(controls.target);
  const dir = new THREE.Vector3(), p = new THREE.Vector3();
  const {left} = document.getElementById('info').getBoundingClientRect();
  const {right} = document.getElementById('list').getBoundingClientRect();
  const outside = [];
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    dir.set(Math.cos(angle), 0.35, Math.sin(angle)).normalize();
    testCamera.position.copy(controls.target).addScaledVector(dir, distance);
    testCamera.lookAt(controls.target);
    testCamera.updateMatrixWorld();
    for (let j = 0; j < geometry.count; j++) {
      mesh.localToWorld(p.fromBufferAttribute(geometry,j)).project(testCamera);
      const x = (p.x + 1) * innerWidth / 2, y = (1 - p.y) * innerHeight / 2;
      if (x < right || x > left || y < 76 || y > innerHeight - 66) {
        outside.push(i);
        break;
      }
    }
  }
  return outside;
}
"""


def go_to_3d(page):
    page.goto(ENTRY)
    page.wait_for_function("window.__cell2d?.S.cell === 'euk'")
    page.locator("#lnk3d").click()
    page.wait_for_function("window.__ok || window.__failed")
    assert page.evaluate("window.__ok"), page.locator("#loader p").text_content()
    page.locator("#loader").wait_for(state="hidden")


def check_relief(page):
    for key in ("euk", "nuc"):
        model = page.evaluate(CHECK_ER)
        assert 7 < model["occupied"] < 23 and model["shell"], (key, model)
        page.locator('#partList [data-id="rer"]').click()
        page.locator('#info [data-act="iso"]').click()
        page.wait_for_function("window.__cell.S.iso")
        assert not page.evaluate(CHECK_FRAMING), "Se recortan cisternas al girar el RE aislado"
        page.locator('#info [data-act="close"]').click()
        if key == "euk":
            page.locator('#partList [data-id="nucleo"]').click()
            page.locator('#info [data-act="detail"]').click()
            page.wait_for_function('window.__cell.S.cell === "nuc"')
            page.wait_for_function("window.__cell.cells.nuc.group.visible")
    print("OK: cisternas localizadas, encuadre al aislar y envoltura nuclear en ambas vistas 3D")


def check_flagella(page):
    page.locator('#seg [data-cell="pro"]').click()
    page.wait_for_function('window.__cell.cells.pro?.group.visible')
    for key in ("pro", "flag"):
        for i in range(32):
            options = dict(key=key, time=i * 0.27, angle=i * math.tau / 8, cut=i % 3 != 0)
            result = page.evaluate(CHECK_JOINTS, options)
            assert all(result.values()), (options, result)
        if key == "pro":
            # Aseguramos un estado de corte coherente antes de usar los controles.
            page.locator("#tbReset").click()
            page.locator('#partList [data-id="flagelo"]').click()
            page.locator('#info [data-act="detail"]').click()
            page.wait_for_function('window.__cell.S.cell === "flag"')
            page.wait_for_function("window.__cell.cells.flag.group.visible")
    print("OK: unión del flagelo y del motor en 32 fases y ocho direcciones")


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"),
            args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        try:
            page = browser.new_page(viewport={"width": 1280, "height": 800},
                offline=True, reduced_motion="reduce")
            page.set_default_timeout(90_000)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            go_to_3d(page)
            check_relief(page)
            check_flagella(page)
            assert not errors, errors
        finally:
            browser.close()


if __name__ == "__main__":
    main()
