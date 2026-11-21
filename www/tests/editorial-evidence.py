"""Reproduce the original sorting, storage and focus observations in three guides.

Browser fixtures are fulfilled inside disposable Playwright contexts. No live site,
game, account or user profile is read or changed.
"""
import json
from collections import Counter, deque
from playwright.sync_api import sync_playwright


START = (('red', 'blue'), ('blue', 'green'), ('green', 'red'), ('gold', 'gold'), ())
SOLUTION = ((0, 4), (1, 0), (2, 1), (2, 4))


def legal_moves(state):
    for source, bottle in enumerate(state):
        if not bottle:
            continue
        for target, destination in enumerate(state):
            if source != target and len(destination) < 2 and (not destination or destination[0] == bottle[0]):
                yield source, target


def transfer(state, move):
    assert move in set(legal_moves(state)), (state, move)
    source, target = move
    result = list(state)
    result[source] = state[source][1:]
    result[target] = (state[source][0],) + state[target]
    result = tuple(result)
    assert all(len(bottle) <= 2 for bottle in result)
    assert Counter(piece for bottle in result for piece in bottle) == Counter(piece for bottle in START for piece in bottle)
    return result


def complete(state):
    return all(not bottle or len(bottle) == 2 and bottle[0] == bottle[1] for bottle in state)


def check_sorting():
    state = START
    for move in SOLUTION:
        state = transfer(state, move)
    assert complete(state)
    detour = transfer(START, (3, 4))
    assert set(legal_moves(detour)) == {(3, 4), (4, 3)}
    assert transfer(detour, (4, 3)) == START
    queue = deque([(START, 0)])
    seen = {START}
    while queue:
        state, distance = queue.popleft()
        if complete(state):
            assert distance == 4
            return {'minimum_moves': distance, 'detour_moves_before_original_board_returns': 2}
        for move in legal_moves(state):
            following = transfer(state, move)
            if following not in seen:
                seen.add(following)
                queue.append((following, distance + 1))
    raise AssertionError('No solution found')


STORAGE_PAGE = '<!doctype html><html lang="en"><title>Isolated storage observation</title><body>Storage fixture</body></html>'
KEYBOARD_PAGE = '''<!doctype html><html lang="en"><title>Isolated focus observation</title>
<style>body{margin:0;min-height:2400px;padding:30px;font:18px sans-serif}input,button,#board{display:block;margin-bottom:25px}#board{padding:20px;border:2px solid #777;width:240px}:focus{outline:4px solid purple}</style>
<label>Search fixture<input id="query"></label><div id="board" tabindex="0" role="region" aria-label="Keyboard target fixture">Focusable target</div><button id="after" tabindex="0">Following control</button>
<script>window.observations=[];window.handled=0;document.getElementById('board').addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();window.handled++}});document.addEventListener('keydown',event=>window.observations.push({key:event.key,target:event.target.id||event.target.tagName,prevented:event.defaultPrevented}));</script></html>'''


def fixtures(context):
    context.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html', body=KEYBOARD_PAGE if '/keyboard' in route.request.url else STORAGE_PAGE))


def check_browser(browser):
    context = browser.new_context(viewport={'width': 1280, 'height': 720})
    fixtures(context)
    page = context.new_page()
    page.goto('http://storage-one.test/start')
    page.evaluate("localStorage.setItem('zupilo-evidence', 'level-4'); sessionStorage.setItem('zupilo-evidence', 'level-4')")
    page.reload()
    assert page.evaluate("localStorage.getItem('zupilo-evidence')") == 'level-4'
    assert page.evaluate("sessionStorage.getItem('zupilo-evidence')") == 'level-4'
    page.goto('http://storage-one.test/another-path')
    assert page.evaluate("localStorage.getItem('zupilo-evidence')") == 'level-4'
    assert page.evaluate("sessionStorage.getItem('zupilo-evidence')") == 'level-4'
    tab = context.new_page()  # A separate top-level page, without an opener.
    tab.goto('http://storage-one.test/start')
    assert tab.evaluate('window.opener === null')
    assert tab.evaluate("localStorage.getItem('zupilo-evidence')") == 'level-4'
    assert tab.evaluate("sessionStorage.getItem('zupilo-evidence')") is None
    tab.goto('http://storage-two.test/start')
    assert tab.evaluate("localStorage.getItem('zupilo-evidence')") is None
    isolated = browser.new_context()
    fixtures(isolated)
    fresh = isolated.new_page()
    fresh.goto('http://storage-one.test/start')
    assert fresh.evaluate("localStorage.getItem('zupilo-evidence')") is None
    isolated.close()

    page.goto('http://focus.test/keyboard')
    page.locator('#query').focus()
    page.keyboard.press('a')
    assert page.locator('#query').input_value() == 'a'
    assert page.evaluate('observations.at(-1).target') == 'query'
    page.keyboard.press('Tab')
    assert page.evaluate('document.activeElement.id') == 'board'
    page.keyboard.press('ArrowDown')
    assert page.evaluate('observations.at(-1)') == {'key': 'ArrowDown', 'target': 'board', 'prevented': True}
    assert page.evaluate('handled') == 1
    assert page.evaluate('scrollY') == 0
    page.keyboard.press('Tab')
    assert page.evaluate('document.activeElement.id') == 'after'
    page.mouse.click(800, 400)
    assert page.evaluate('document.activeElement.tagName') == 'BODY'
    page.keyboard.press('ArrowDown')
    page.wait_for_timeout(300)  # Observe default scrolling after the browser's key animation.
    unhandled_scroll = page.evaluate('scrollY > 0')
    assert page.evaluate('observations.at(-1)') == {'key': 'ArrowDown', 'target': 'BODY', 'prevented': False}
    result = {'version': browser.version, 'storage': {'reload_and_same_origin_path': 'retained', 'new_tab_local': 'retained', 'new_tab_session_without_opener': 'absent', 'other_origin_local': 'absent', 'fresh_context_local': 'absent'}, 'keyboard': {'typed_character_target': 'input', 'tab_order': ['query', 'board', 'after'], 'handled_down_target': 'board', 'handled_down_scroll': False, 'unhandled_down_target': 'BODY', 'unhandled_down_scroll': unhandled_scroll}}
    context.close()
    return result


if __name__ == '__main__':
    results = {'sorting': check_sorting()}
    with sync_playwright() as playwright:
        for name in ('chromium', 'webkit'):
            browser = getattr(playwright, name).launch(headless=True)
            results[name] = check_browser(browser)
            browser.close()
    print(json.dumps(results, indent=2))
