"""Regresión de la ruta real sin servidor, conexión ni datos de usuario.

Requiere Python 3.10+ y Playwright. CHROMIUM_BIN permite usar un binario propio.
"""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
ENTRY = (ROOT / "index.html").as_uri()
WAIT = 90_000  # WebGL por software puede tardar en equipos sin GPU.


def check_layout(page):
    """Rechaza controles principales fuera de pantalla o cubiertos."""
    obstructed = page.evaluate("""() => {
        const targets = document.querySelectorAll(
             '#seg button, #lnk2d, #lnk3d, #atlas-search, #btnCompare');
        return [...targets].filter(node => {
            const r = node.getBoundingClientRect();
            const hit = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
            return r.left < -1 || r.right > innerWidth + 1 || !hit || !node.contains(hit);
        }).map(node => node.id || node.textContent);
    }""")
    assert not obstructed, f"Controles inaccesibles: {obstructed}"


def check_content(page):
    """Verifica que exista una ficha navegable por vista y por componente."""
    models = page.evaluate("window.CELULA_DATOS.INFO")
    questions = set()
    for key, model in models.items():
        ids = [part["id"] for part in model["parts"]]
        assert len(set(ids)) == len(ids), f"ID repetido en {key}"
        for item in [model, *model["parts"]]:
            label = (key, item.get("id", "general"))
            if "detail" in item:
                assert item["detail"] in models, label
            card = item["study"]
            assert all(card[k].strip() for k in ("mechanism", "connection", "question", "answer")), label
            assert card["question"] not in questions, label
            questions.add(card["question"])
            assert card["sources"], label
            for title, url in card["sources"]:
                assert title.strip() and url.startswith("https://"), label
    assert len(questions) >= 83, f"Sólo se encontraron {len(questions)} preguntas"


def without_webgl(browser):
    """La salida de emergencia abre la bacteria del modelo interno, no el otro tipo."""
    page = browser.new_page(offline=True)
    page.add_init_script("""{
        const context = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
            return type === 'webgl2' ? null : context.call(this, type, ...args);
        };
    }""")
    page.goto((ROOT / "celula.html").as_uri() + "?detalle=flag")
    page.locator("#loader a").click()
    page.wait_for_function("window.__cell2d?.S.cell === 'pro'")
    page.context.close()
    print("OK: si no hay WebGL2 se puede volver a la bacteria en 2D")


def run(browser, width, height, mobile):
    page = browser.new_page(
        viewport={"width": width, "height": height},
        device_scale_factor=2 if mobile else 1,
        is_mobile=mobile, has_touch=mobile, reduced_motion="reduce",
        offline=True,
    )
    page.set_default_timeout(WAIT)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("requestfailed", lambda r: errors.append(f"{r.url}: {r.failure}"))

    def activate(selector):
        target = page.locator(selector).first
        if mobile:
            target.tap()
        else:
            target.click()

    page.goto(ENTRY)
    page.wait_for_function("window.__cell2d?.S.cell === 'euk'")
    check_layout(page)
    assert page.locator("#partList [data-id]").count() >= 17
    if not mobile:
        check_content(page)
        # En el límite exacto, CSS y JS deben elegir la misma disposición.
        page.set_viewport_size({"width": 860, "height": 720})
        expect(page.locator("#info")).to_be_hidden()
        page.set_viewport_size({"width": 320, "height": 568})
        check_layout(page)
        page.set_viewport_size({"width": width, "height": height})
        expect(page.locator("#info")).to_be_visible()
    activate("#btnCompare")
    expect(page.locator("#modal")).to_be_visible()
    assert page.locator("#cmpSrc a").count() > 0
    page.keyboard.press("2")
    assert page.evaluate("window.__cell2d.S.cell === 'euk'"), "Atajo activo debajo del modal"
    activate("#modalX")
    expect(page.locator("#modal")).to_be_hidden()

    activate("#atlas-search")
    finder = page.locator("#atlas-finder")
    expect(finder).to_be_visible()
    finder.locator("input").first.press_sequentially("mitocondria")
    expect(finder).to_contain_text("Mitocondrias")
    page.keyboard.press("Enter")
    expect(finder).to_be_hidden()
    expect(page.locator("#info h3").first).to_have_text("Mitocondrias")
    assert page.evaluate("window.__cell2d.S.cell === 'euk' && !window.__cell2d.S.tour")

    activate('#partList [data-id="nucleo"]')
    expect(page.locator("#info h3").first).to_have_text("Núcleo")
    assert page.locator("#info .ip-study a[href^='https://']").count() > 0
    activate('#seg [data-cell="pro"]')
    assert page.locator("#partList [data-id]").count() >= 10
    activate("#lnk3d")
    page.wait_for_function("window.__ok || window.__failed")
    assert page.evaluate("window.__ok"), page.locator("#loader").inner_text()
    expect(page.locator("#loader")).to_be_hidden(timeout=WAIT)
    check_layout(page)
    page.wait_for_function("window.__cell?.S.cell === 'pro'")
    assert page.evaluate("""() => {
        const gl = window.__cell.renderer.getContext();
        return !gl.isContextLost() && gl.drawingBufferWidth > 0 &&
               gl.drawingBufferHeight > 0 && window.__cell.renderer.info.render.frame > 0;
    }""")
    old_cut = page.evaluate("window.__cell.S.cut")
    activate("#tbCut")
    assert page.evaluate("window.__cell.S.cut") != old_cut
    old_pause = page.evaluate("window.__cell.S.paused")
    activate("#tbPause")
    assert page.evaluate("window.__cell.S.paused") != old_pause
    activate("#tbPause")

    activate('#partList [data-id="flagelo"]')
    activate('#info [data-act="detail"]')
    page.wait_for_function("window.__cell.S.cell === 'flag'")
    assert page.locator("#partList [data-id]").count() >= 12
    activate('#info [data-act="back"]')
    page.wait_for_function("window.__cell.S.cell === 'pro' && window.__cell.S.sel === 'flagelo'")
    activate("#lnk2d")
    page.wait_for_function("window.__cell2d?.S.cell === 'pro' && window.__cell2d.S.sel === 'flagelo'")
    check_layout(page)
    assert not errors, errors
    print(f"OK: {width}×{height}, 2D → 3D → motor flagelar → 3D → 2D, sin conexión")
    page.context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_BIN"),
            args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
        )
        try:
            expect.set_options(timeout=WAIT)
            without_webgl(chromium)
            run(chromium, 1280, 800, False)
            run(chromium, 390, 844, True)
        finally:
            chromium.close()
