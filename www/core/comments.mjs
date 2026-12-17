const dateFormat = new Intl.DateTimeFormat('en', {dateStyle:'medium', timeStyle:'short'});
const maxShown = 50;
const clean = value => value.normalize('NFC').trim().replace(/\s+/gu, ' ');

// Keep public requests separate from private notes. A temporary outage must
// never make a post look successful or publish a previously private comment.
async function request(url, method, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let response, data;
  try {
    response = await fetch(url, {
      method, cache:'no-store', signal:controller.signal,
      headers:body ? {'Content-Type':'application/json', Accept:'application/json'} : {Accept:'application/json'},
      body:body && JSON.stringify(body)
    });
    if (method === 'GET' && [404,405].includes(response.status)) return null;
    try {
      data = await response.json();
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      if (method === 'GET' && response.ok && !response.headers.get('content-type')?.includes('json')) return null;
    }
  } catch {
    throw new Error('Could not reach the comments service. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok || !Array.isArray(data?.comments)) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'Comments are unavailable. Please try again.');
  }
  return data;
}

function browserComments(slug, method, body) {
  const key = 'zupilo.comments.v1.' + slug;
  try {
    const comments = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(comments)) throw new Error();
    if (method === 'POST') {
      const id = crypto.getRandomValues(new Uint32Array(4)).join('-');
      comments.unshift({...body, id, createdAt:new Date().toISOString(), mine:true});
    } else if (method === 'DELETE') {
      const index = comments.findIndex(item => item.id === body.id && item.mine);
      if (index !== -1) comments.splice(index, 1);
    }
    if (method !== 'GET') localStorage.setItem(key, JSON.stringify(comments));
    return {comments, total:comments.length};
  } catch {
    throw new Error('Browser storage is unavailable. Check your site storage settings and try again.');
  }
}

function entry(comment, remove) {
  const li = document.createElement('li');
  li.innerHTML = `<span class="comment-avatar" aria-hidden="true"></span>
    <div class="comment-body">
      <div class="comment-byline"><strong dir="auto"></strong><time></time></div>
      <p dir="auto"></p>
    </div>`;
  li.querySelector('strong').textContent = comment.name;
  li.querySelector('p').textContent = comment.text;
  li.querySelector('.comment-avatar').textContent = Array.from(comment.name)[0]?.toUpperCase() || '';
  const date = new Date(comment.createdAt);
  if (comment.createdAt && Number.isFinite(date.valueOf())) {
    const time = li.querySelector('time');
    time.dateTime = date.toISOString();
    time.textContent = dateFormat.format(date);
  }
  if (comment.mine) {
    const actions = document.createElement('div');
    actions.className = 'comment-actions';
    actions.innerHTML = `<button type="button">Delete</button>
      <button type="button" hidden>Cancel</button>
      <button type="button" hidden>Delete comment</button>`;
    const [ask, cancel, confirm] = actions.children;
    function expand(open) {
      ask.hidden = open;
      cancel.hidden = confirm.hidden = !open;
      (open ? cancel : ask).focus({preventScroll:true});
    }
    ask.onclick = () => expand(true);
    cancel.onclick = () => expand(false);
    confirm.onclick = () => remove(comment.id);
    actions.onkeydown = event => { if (event.key === 'Escape') expand(false); };
    li.querySelector('.comment-body').append(actions);
  }
  return li;
}

export async function mountComments(root, slug) {
  const host = root.querySelector('[data-conversation]');
  if (!host || host.dataset.mounted) return;
  host.dataset.mounted = 'true';
  const url = '/api/v1/comments?game=' + encodeURIComponent(slug);
  host.innerHTML = `<form hidden novalidate>
      <label for="comment-name">Display name</label>
      <input id="comment-name" name="name" type="text" placeholder="Your nickname" autocomplete="nickname" required minlength="2" maxlength="24">
      <label class="comment-message-label" for="comment-text">Comment</label>
      <textarea id="comment-text" name="text" rows="3" required minlength="2" maxlength="600" placeholder="Share a tip or ask a question…" aria-describedby="comment-visibility comment-count"></textarea>
      <div class="comment-submit">
        <p id="comment-visibility"></p>
        <span id="comment-count">0 / 600</span>
        <button type="submit">Post comment</button>
      </div>
    </form>
    <p class="comment-status" role="status" tabindex="-1">Loading comments…</p>
    <button type="button" class="comment-retry" hidden>Try again</button>
    <p class="comment-summary"></p>
    <ol aria-label="Latest comments"></ol>`;
  const form = host.querySelector('form');
  const name = form.querySelector('input');
  const text = form.querySelector('textarea');
  const submit = form.querySelector('button');
  const status = host.querySelector('.comment-status');
  const retry = host.querySelector('.comment-retry');
  const list = host.querySelector('ol');
  const summary = host.querySelector('.comment-summary');
  let local = false, busy = false;

  function feedback(message, error = false) {
    status.classList.toggle('comment-error', error);
    status.textContent = message;
  }
  function draw({comments, total}) {
    const latest = [...comments].sort((a,b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, maxShown);
    summary.textContent = !latest.length ? (local ? 'No saved comments yet.' : 'Be the first to share a tip.')
      : total > maxShown ? `Latest ${maxShown} of ${total} comments`
      : latest.length === 1 ? '1 comment' : `${latest.length} comments · Newest first`;
    list.replaceChildren(...latest.map(item => entry(item, id => update('DELETE', {id}))));
  }
  async function update(method, body) {
    if (busy) return;
    busy = true;
    retry.hidden = true;
    name.readOnly = text.readOnly = true;
    host.querySelectorAll('button').forEach(b => b.disabled = true);
    feedback(method === 'GET' ? 'Loading comments…' : method === 'POST' ? 'Saving comment…' : 'Deleting comment…');
    try {
      const result = local ? null : await request(url, method, body);
      if (method === 'GET') {
        local = !result;
        host.dataset.commentsMode = local ? 'browser' : 'public';
        host.querySelector('#comment-visibility').textContent = local
          ? 'Only you can see these comments in this browser.'
          : 'Comments are public. Leave out links and personal details.';
        submit.textContent = local ? 'Save comment' : 'Post comment';
      }
      draw(result ?? browserComments(slug, method, body));
      form.hidden = false;
      if (method === 'POST') {
        text.value = '';
        host.querySelector('#comment-count').textContent = '0 / 600';
        feedback(local ? 'Saved in this browser.' : 'Comment posted.');
      } else if (method === 'DELETE') {
        feedback('Comment deleted.');
        status.focus();
      } else {
        feedback('');
      }
    } catch (error) {
      feedback(error.message, true);
      retry.hidden = method !== 'GET';
      if (method === 'DELETE') status.focus();
    } finally {
      name.readOnly = text.readOnly = false;
      host.querySelectorAll('button').forEach(b => b.disabled = false);
      busy = false;
    }
  }

  // Allow text entry and native keyboard navigation without game shortcuts.
  host.addEventListener('keydown', event => event.stopPropagation());
  host.addEventListener('keyup', event => event.stopPropagation());
  form.oninput = event => {
    event.target.removeAttribute('aria-invalid');
    host.querySelector('#comment-count').textContent = [...clean(text.value)].length + ' / 600';
    feedback('');
  };
  form.onsubmit = event => {
    event.preventDefault();
    for (const field of [name, text]) {
      const length = [...clean(field.value)].length;
      if (length < field.minLength || length > field.maxLength) {
        field.setAttribute('aria-invalid','true');
        feedback(`Enter a ${field === name ? 'display name' : 'comment'} with ${field.minLength} to ${field.maxLength} characters.`, true);
        field.focus();
        return;
      }
    }
    update('POST', {name:clean(name.value), text:clean(text.value)});
  };
  retry.onclick = () => update('GET');
  await update('GET');
}
