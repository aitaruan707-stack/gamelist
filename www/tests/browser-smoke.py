"""Check editorial navigation, original explainers and retired game URLs."""
import argparse
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

arguments = argparse.ArgumentParser()
arguments.add_argument('--url', default='http://localhost:8125')
arguments.add_argument('--screenshots', default='/tmp/zupilo-redesign-qa')
args = arguments.parse_args()
shots = Path(args.screenshots)
shots.mkdir(parents=True, exist_ok=True)


def check_original_explainers(browser, engine, url, errors):
    """Exercise the three expanded articles, rather than repeating the whole site matrix."""
    articles = {
        'sorting-puzzles': 'sorting',
        'browser-game-save-data': 'saves',
        'keyboard-controls-not-working': 'keyboard',
    }
    context = browser.new_context(viewport={'width': 390, 'height': 900}, reduced_motion='reduce')
    context.route('https://**/*', lambda route: route.continue_() if urlparse(route.request.url).hostname == urlparse(url).hostname else route.abort())
    page = context.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    failed_assets = []
    page.on('response', lambda response: failed_assets.append((response.status, response.url))
            if response.status >= 400 and urlparse(response.url).hostname == urlparse(url).hostname else None)
    for slug, artwork in articles.items():
        for width in [320, 390, 768, 1440]:
            label = (engine, slug, width)
            page.set_viewport_size({'width': width, 'height': 900})
            response = page.goto(url.rstrip('/') + '/guides/' + slug + '.html', wait_until='networkidle')
            assert response.status == 200, label
            expect(page.locator('#quick-answer')).to_have_count(1)
            assert page.locator('#quick-answer').evaluate(
                "answer => !!(answer.compareDocumentPosition(document.querySelector('.article-cover')) & Node.DOCUMENT_POSITION_FOLLOWING)"), (label, 'answer before cover')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (label, 'page overflow')
            cover = page.locator('.article-cover img')
            page.wait_for_function('(image) => image.complete && image.naturalWidth > 0', arg=cover.element_handle())
            cover.evaluate('(image) => image.decode()')
            assert '/assets/fantasy/' + artwork in cover.evaluate('(image) => image.currentSrc'), (label, 'dedicated cover')
            expect(cover).not_to_have_attribute('alt', '')
            if width == 390:
                page.screenshot(path=str(shots / f'{engine}-{slug}-summary.png'), animations='disabled')

            toc_link = page.locator('.article-toc a[href="#worked-example"]')
            expect(toc_link).to_have_count(1)
            toc_link.click()
            expect(page).to_have_url(url.rstrip('/') + '/guides/' + slug + '.html#worked-example')
            evidence = page.locator('#worked-example')
            expect(evidence).to_be_visible()
            heading = evidence.locator('h2#worked-example-heading')
            expect(heading).to_be_in_viewport()
            heading_bounds = heading.bounding_box()
            header_bounds = page.locator('.site-header').bounding_box()
            assert heading_bounds['y'] >= header_bounds['y'] + header_bounds['height'] - 1, (label, 'anchor heading behind sticky header')
            assert evidence.get_attribute('aria-labelledby') == 'worked-example-heading', label
            for figure in evidence.locator('figure').all():
                bounds = figure.bounding_box()
                assert bounds is not None and bounds['width'] > 0, (label, 'visible diagram')
                assert bounds['x'] >= -1 and bounds['x'] + bounds['width'] <= width + 1, (label, 'diagram overflow', bounds)
                expect(figure.locator('figcaption')).not_to_have_text('')
            assert evidence.locator('canvas, iframe').count() == 0, (label, 'readable static diagram')

            tables = evidence.locator('.evidence-table-wrap')
            if slug != 'sorting-puzzles':
                expect(tables).to_have_count(1)
                hint = evidence.locator('.evidence-scroll-hint')
                expect(hint).to_have_text('Scroll sideways for all columns →')
                if width <= 390:
                    expect(hint).to_be_visible()
                else:
                    expect(hint).to_be_hidden()
            for table in tables.all():
                expect(table).to_have_attribute('tabindex', '0')
                assert table.get_attribute('aria-label'), (label, 'labelled scroll region')
                metrics = table.evaluate('''element => {
                    const bounds = element.getBoundingClientRect();
                    const style = getComputedStyle(element);
                    const before = element.scrollLeft;
                    element.scrollLeft = element.scrollWidth;
                    const canScroll = element.scrollLeft > before;
                    element.scrollLeft = 0;
                    return {left: bounds.left, right: bounds.right, client: element.clientWidth,
                            content: element.scrollWidth, overflow: style.overflowX, canScroll};
                }''')
                assert metrics['left'] >= -1 and metrics['right'] <= width + 1, (label, 'table container overflow', metrics)
                assert metrics['overflow'] in ['auto', 'scroll'], (label, 'scrollable table container', metrics)
                if metrics['content'] > metrics['client'] + 1:
                    assert metrics['canScroll'], (label, 'table content is reachable', metrics)
                if width <= 390:
                    assert metrics['canScroll'], (label, 'mobile table scrolls internally', metrics)
            method = evidence.locator('details.evidence-method')
            method.locator('summary').click()
            expect(method).to_have_attribute('open', '')
            expect(method.locator('p')).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (label, 'expanded method overflow')
            # A tall element capture includes the current sticky-header paint position;
            # hide it only for this crop after testing the real anchor position above.
            evidence.screenshot(path=str(shots / f'{engine}-{slug}-{width}-evidence.png'), animations='disabled',
                                style='.site-header { visibility: hidden !important; }')
    assert not failed_assets, (engine, failed_assets)
    context.close()


def check_carousel(browser, url, errors):
    carousel = browser.new_page(viewport={'width': 1440, 'height': 1050})
    carousel.on('pageerror', lambda error: errors.append(str(error)))
    carousel.route('https://**/*', lambda route: route.continue_() if urlparse(route.request.url).hostname == urlparse(url).hostname else route.abort())
    carousel.clock.install()
    carousel.goto(url, wait_until='networkidle')
    hero = carousel.locator('[data-hero]')
    slides = hero.locator('[data-hero-slide]')
    dots = hero.locator('button[data-hero-index]')
    previous = hero.get_by_role('button', name='Previous scene', exact=True)
    next_scene = hero.get_by_role('button', name='Next scene', exact=True)
    pause = hero.locator('button[data-hero-pause]')
    outside_link = carousel.get_by_role('link', name='Guides', exact=True)
    expect(slides).to_have_count(3)
    assert slides.locator('img').evaluate_all('(images) => images.length === 3 && images.every(image => image.complete && image.naturalWidth > 0)'), 'All three hero images must load before the first scene change'
    expect(slides.nth(0)).to_be_visible()
    expect(dots.nth(0)).to_have_attribute('aria-pressed', 'true')

    previous.click()
    expect(slides.nth(2)).to_be_visible()
    expect(previous).to_be_focused()
    next_scene.click()
    expect(slides.nth(0)).to_be_visible()
    next_scene.press('ArrowRight')
    expect(slides.nth(1)).to_be_visible()
    expect(next_scene).to_be_focused()
    next_scene.press('ArrowLeft')
    expect(slides.nth(0)).to_be_visible()
    expect(next_scene).to_be_focused()
    dots.nth(1).click()
    expect(slides.nth(1)).to_be_visible()
    expect(dots.nth(1)).to_have_attribute('aria-pressed', 'true')
    expect(dots.nth(0)).to_have_attribute('aria-pressed', 'false')
    expect(dots.nth(2)).to_have_attribute('aria-pressed', 'false')
    expect(hero.locator('[data-hero-status]')).to_have_text('Slide 2 of 3.')

    # Focus within the hero pauses rotation independently of the pointer.
    carousel.mouse.move(0, 0)
    carousel.clock.fast_forward(14000)
    expect(slides.nth(1)).to_be_visible()
    expect(dots.nth(1)).to_be_focused()

    # Moving focus outside leaves hover as the only pause condition.
    hero.hover()
    outside_link.focus()
    carousel.clock.fast_forward(14000)
    expect(slides.nth(1)).to_be_visible()
    carousel.mouse.move(0, 0)
    carousel.clock.fast_forward(7000)
    expect(slides.nth(2)).to_be_visible()

    pause.click()
    expect(pause).to_have_attribute('aria-pressed', 'true')
    expect(pause).to_have_attribute('aria-label', 'Resume rotation')
    expect(pause).to_have_text('Resume rotation')
    outside_link.focus()
    carousel.mouse.move(0, 0)
    carousel.clock.fast_forward(14000)
    expect(slides.nth(2)).to_be_visible()
    pause.click()
    expect(pause).to_have_attribute('aria-pressed', 'false')
    expect(pause).to_have_attribute('aria-label', 'Pause rotation')
    outside_link.focus()
    carousel.mouse.move(0, 0)
    carousel.clock.fast_forward(7000)
    expect(slides.nth(0)).to_be_visible()
    expect(carousel.get_by_role('heading', level=1)).to_have_text('Find your next little wonder.')
    carousel.close()

    reduced = browser.new_page(viewport={'width': 1440, 'height': 1050}, reduced_motion='reduce')
    reduced.on('pageerror', lambda error: errors.append(str(error)))
    reduced.route('https://**/*', lambda route: route.continue_() if urlparse(route.request.url).hostname == urlparse(url).hostname else route.abort())
    reduced.clock.install()
    reduced.goto(url, wait_until='networkidle')
    expect(reduced.locator('[data-hero-pause]')).to_have_attribute('aria-pressed', 'true')
    reduced.clock.fast_forward(14000)
    expect(reduced.locator('[data-hero-slide]').nth(0)).to_be_visible()
    reduced.get_by_role('button', name='Next scene', exact=True).click()
    expect(reduced.locator('[data-hero-slide]').nth(1)).to_be_visible()
    expect(reduced.get_by_role('heading', level=1)).to_have_text('Find your next little wonder.')
    reduced.close()


def check_games(browser, url, errors):
    """Verify games catalog, filtering and live interactions across all 10 games."""
    slugs = [
        'color-flask-sort', 'zero-oh-no', 'binary-balance', 'garden-nonogram',
        'untangle-lines', 'crystal-match', 'flood-color', 'block-drop',
        'slide-fifteen', 'merge-2048'
    ]
    context = browser.new_context(viewport={'width': 1440, 'height': 960})
    context.route('https://**/*', lambda route: route.continue_() if urlparse(route.request.url).hostname == urlparse(url).hostname else route.abort())
    page = context.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    failed = []
    page.on('response', lambda r: failed.append((r.status, r.url)) if r.status >= 400 and urlparse(r.url).hostname == urlparse(url).hostname else None)

    resp = page.goto(url.rstrip('/') + '/games.html', wait_until='networkidle')
    assert resp.status == 200
    expect(page.locator('#game-catalog .game-card')).to_have_count(10)
    page.get_by_role('button', name='Logic grid (3)').click()
    expect(page.locator('#game-catalog .game-card:visible')).to_have_count(3)
    page.get_by_role('button', name='All games (10)').click()
    expect(page.locator('#game-catalog .game-card:visible')).to_have_count(10)

    for slug in slugs:
        for width in [390, 1440]:
            page.set_viewport_size({'width': width, 'height': 900})
            res = page.goto(f'{url.rstrip("/")}/games/{slug}.html', wait_until='networkidle')
            assert res.status == 200, (slug, width, res.status)
            expect(page.locator('[data-game-board]')).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (slug, width, 'overflow')
            if width == 1440:
                if slug == 'color-flask-sort':
                    page.locator('.flask-btn').first.click()
                    expect(page.locator('.game-status')).to_contain_text('Selected Flask 1')
                elif slug in ('zero-oh-no', 'binary-balance'):
                    page.get_by_role('button', name='Hint', exact=True).click()
                    expect(page.locator('.game-status')).to_contain_text('Hint')
                elif slug == 'garden-nonogram':
                    page.locator('.nono-cell').first.click()
                    expect(page.locator('.game-status')).to_contain_text('Row 1')
                elif slug == 'untangle-lines':
                    page.get_by_role('button', name='Hint', exact=True).click()
                    expect(page.locator('.game-status')).to_contain_text('Hint')
                elif slug == 'crystal-match':
                    page.get_by_role('button', name='Hint', exact=True).click()
                    expect(page.locator('.game-status')).to_contain_text('Hint')
                elif slug == 'flood-color':
                    page.locator('.game-board-surface + .game-actions button:not([disabled])').first.click()
                    expect(page.locator('.game-status')).to_contain_text('Flooded')
                elif slug == 'block-drop':
                    page.get_by_role('button', name='Rotate piece', exact=True).click()
                    page.get_by_role('button', name='Hard drop', exact=True).click()
                elif slug == 'slide-fifteen':
                    page.get_by_role('button', name='Hint', exact=True).click()
                    expect(page.locator('.game-status')).to_contain_text('Hint')
                elif slug == 'merge-2048':
                    page.get_by_role('button', name='Slide left', exact=True).click()
                    page.get_by_role('button', name='Slide down', exact=True).click()
                if slug in ('color-flask-sort', 'garden-nonogram', 'untangle-lines', 'block-drop', 'merge-2048'):
                    page.screenshot(path=str(shots / f'game-{slug}-desktop.png'), animations='disabled')
            elif width == 390 and slug in ('color-flask-sort', 'garden-nonogram', 'merge-2048'):
                page.screenshot(path=str(shots / f'game-{slug}-mobile.png'), animations='disabled')
    page.set_viewport_size({'width': 1440, 'height': 960})
    page.goto(url.rstrip('/') + '/games.html', wait_until='networkidle')
    page.screenshot(path=str(shots / 'games-desktop.png'), animations='disabled')
    assert not failed, failed
    context.close()


def launch_chromium(pw):
    chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    try:
        return pw.chromium.launch(headless=True)
    except Exception:
        if os.path.exists(chrome):
            return pw.chromium.launch(executable_path=chrome, headless=True)
        raise


with sync_playwright() as pw:
    browser = launch_chromium(pw)
    page = browser.new_page(viewport={'width': 1440, 'height': 1050})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://**/*', lambda route: route.continue_() if urlparse(route.request.url).hostname == urlparse(args.url).hostname else route.abort())
    response = page.goto(args.url, wait_until='networkidle')
    assert response.status == 200
    expect(page.get_by_role('heading', level=1)).to_have_text('Find your next little wonder.')
    assert page.locator('.hero-scene.is-active img').evaluate('(img) => img.complete && img.naturalWidth > 0')
    assert page.locator('.sorting-diagram').count() == 0
    page.screenshot(path=str(shots / 'home-desktop.png'), full_page=True)
    page.screenshot(path=str(shots / 'home-first-screen.png'))
    page.get_by_role('link', name='Guides', exact=True).click()
    expect(page.locator('#guide-results .story')).to_have_count(12)
    query = page.get_by_role('searchbox', name='Find a guide')
    query.fill('keyboard')
    page.locator('#find').get_by_role('button', name='Search', exact=True).click()
    expect(page.get_by_role('status')).to_contain_text('found')
    assert 'q=keyboard' in page.url
    assert page.locator('#guide-results .story:visible').count() > 0
    page.reload(wait_until='networkidle')
    expect(page.get_by_role('searchbox', name='Find a guide')).to_have_value('keyboard')
    query.fill('impossibleresultzz')
    expect(page.get_by_role('heading', name='No guides found')).to_be_visible()
    page.get_by_role('button', name='Show all guides').click()
    expect(page.locator('#guide-results .story:visible')).to_have_count(12)
    page.screenshot(path=str(shots / 'guides-desktop.png'), full_page=True)
    page.locator('#guide-results h3 a[href="/guides/sorting-puzzles.html"]').click()
    expect(page.get_by_role('heading', name='Make space, then use what you exposed')).to_be_visible()
    expect(page.locator('#quick-answer')).to_be_visible()
    expect(page.locator('.related .story-body').first).to_be_visible()
    page.get_by_role('link', name='Make space, then use what you exposed', exact=True).click()
    assert page.url.endswith('#section-1')
    page.locator('.faq summary').first.click()
    expect(page.locator('.faq details').first).to_have_attribute('open', '')
    page.screenshot(path=str(shots / 'article-desktop.png'), full_page=True)
    for width in [320, 390, 540, 768, 1024, 1440, 1920]:
        page.set_viewport_size({'width': width, 'height': 900})
        page.goto(args.url, wait_until='networkidle')
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth'), width
        assert page.locator('iframe, canvas').count() == 0
        if width <= 540:
            button = page.get_by_role('button', name='Menu', exact=True)
            button.click()
            navigation = page.get_by_role('navigation', name='Main navigation')
            expect(navigation).to_be_visible()
            expect(navigation).to_have_css('opacity', '1')
            nav_bounds = navigation.bounding_box()
            assert nav_bounds is not None, width
            for link in navigation.get_by_role('link').all():
                link_bounds = link.bounding_box()
                label = (width, link.inner_text())
                assert link_bounds is not None, label
                assert link_bounds['height'] >= 44, (label, 'touch target height', link_bounds)
                assert link_bounds['x'] >= nav_bounds['x'] - 0.5, (
                    label, 'left edge clipped', link_bounds, nav_bounds)
                assert link_bounds['x'] + link_bounds['width'] <= nav_bounds['x'] + nav_bounds['width'] + 0.5, (
                    label, 'right edge clipped', link_bounds, nav_bounds)
                assert link_bounds['y'] >= nav_bounds['y'] - 0.5, (
                    label, 'top edge clipped', link_bounds, nav_bounds)
                assert link_bounds['y'] + link_bounds['height'] <= nav_bounds['y'] + nav_bounds['height'] + 0.5, (
                    label, 'bottom edge clipped', link_bounds, nav_bounds)
            expect(page.get_by_role('searchbox', name='Search the journal')).to_be_visible()
            page.get_by_role('searchbox', name='Search the journal').focus()
            page.keyboard.press('Escape')
            expect(button).to_have_attribute('aria-expanded', 'false')
        if width == 390:
            page.screenshot(path=str(shots / 'home-mobile.png'), full_page=True)
            page.goto(args.url + '/guides/sorting-puzzles.html', wait_until='networkidle')
            assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
            expect(page.locator('.related .story-body').first).to_be_visible()
            page.screenshot(path=str(shots / 'article-mobile.png'), full_page=True)
    for path in ['/games/relay-garden.html', '/assets/relay/play.mjs', '/assets/relay/garden.webp',
                 '/hyper-feed/lihuadoku/index.html', '/g/lihuadoku.html', '/play.html?id=lihuadoku', '/games.json']:
        response = page.request.get(args.url + path)
        assert response.status == 404, (path, response.status)
    page.goto(args.url + '/games/relay-garden.html')
    expect(page.get_by_role('heading', level=1)).to_contain_text('new way in')
    expect(page.get_by_role('link', name='Explore the guides')).to_be_visible()
    check_carousel(browser, args.url, errors)
    check_original_explainers(browser, 'chromium', args.url, errors)
    check_games(browser, args.url, errors)
    assert not errors, errors
    browser.close()
    try:
        webkit = pw.webkit.launch(headless=True)
    except Exception as exc:
        print(f'Skipping WebKit pass (binary unavailable in current cache): {exc.__class__.__name__}')
    else:
        check_original_explainers(webkit, 'webkit', args.url, errors)
        check_games(webkit, args.url, errors)
        assert not errors, errors
        webkit.close()
        print('WebKit pass completed for explainers and all 10 games.')
    print('Passed responsive navigation, searchable guides, article flow, related reading, retired game 404s, carousel controls, three original explainers and all 10 playable games.')
