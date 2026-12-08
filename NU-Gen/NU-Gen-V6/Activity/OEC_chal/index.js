const $ = (selector) => document.querySelector(selector);
const CANCELLED = Symbol('cancelled');
// Waits, but gives up quietly if the player left the game in the meantime.
const sleep = (ms) =>
  new Promise((resolve, reject) => {
    const run = state.run;
    setTimeout(() => (run === state.run ? resolve() : reject(CANCELLED)), ms);
  });
const palette = ['#f0a35e', '#6c8cf0', '#e0607e', '#4fb286', '#a06cd5', '#d9a441', '#3aa7c9'];

const state = {
  data: null,
  playerName: 'You',
  results: [],
  answered: 0,
  total: 0,
  commentCount: 0,
  run: 0,
  rejectPending: null
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function colorFor(name) {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return palette[sum % palette.length];
}

function makeAvatar(name, big) {
  const node = el('div', big ? 'avatar big' : 'avatar', name.charAt(0).toUpperCase());
  node.style.background = colorFor(name);
  return node;
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach((screen) => {
    screen.classList.toggle('active', screen.id === id);
  });
}

function updateProgress() {
  const pct = state.total ? (state.answered / state.total) * 100 : 0;
  document.querySelectorAll('.progress-fill').forEach((bar) => {
    bar.style.width = pct + '%';
  });
}

function countChoices(data) {
  const all = [...data.chat.steps, ...data.facebook.steps];
  return all.filter((step) => step.type === 'choice').length;
}

function askChoice(tray, options, hint) {
  return new Promise((resolve, reject) => {
    state.rejectPending = () => reject(CANCELLED);
    tray.innerHTML = '';
    tray.appendChild(el('div', 'tray-hint', hint));
    shuffle(options).forEach((option) => {
      const button = el('button', 'option', option.text);
      button.addEventListener('click', () => {
        tray.classList.remove('open');
        tray.innerHTML = '';
        resolve(option);
      });
      tray.appendChild(button);
    });
    tray.classList.add('open');
  });
}

function bestOption(step) {
  return step.options.reduce((best, option) => (option.points > best.points ? option : best));
}

function record(step, picked) {
  state.results.push({ topic: step.topic, picked, best: bestOption(step) });
  state.answered++;
  updateProgress();
}

function coach(container, option) {
  const tone = option.points >= 8 ? 'good' : option.points >= 4 ? 'ok' : 'bad';
  const icon = tone === 'good' ? '✅' : tone === 'ok' ? '👍' : '⚠️';
  container.appendChild(el('div', 'coach ' + tone, icon + ' ' + option.tip));
}

function addBubble(box, side, text) {
  const row = el('div', 'row ' + side);
  if (side === 'friend') row.appendChild(makeAvatar(state.data.chat.friend.name));
  row.appendChild(el('div', 'bubble', text));
  box.appendChild(row);
  box.scrollTop = box.scrollHeight;
}

async function friendSays(box, text) {
  const row = el('div', 'row friend');
  row.appendChild(makeAvatar(state.data.chat.friend.name));
  const dots = el('div', 'bubble typing');
  dots.innerHTML = '<span></span><span></span><span></span>';
  row.appendChild(dots);
  box.appendChild(row);
  box.scrollTop = box.scrollHeight;
  await sleep(Math.min(1800, 500 + text.length * 22));
  row.remove();
  addBubble(box, 'friend', text);
}

async function playChat() {
  const chat = state.data.chat;
  const box = $('#messages');
  const tray = $('#chat-tray');
  box.innerHTML = '';
  $('#chat-name').textContent = chat.friend.name;
  $('#chat-status').textContent = chat.friend.status;
  const holder = $('#chat-avatar');
  holder.innerHTML = '';
  holder.appendChild(makeAvatar(chat.friend.name, true));
  showScreen('screen-chat');
  await sleep(500);

  for (const step of chat.steps) {
    if (step.type === 'message') {
      await friendSays(box, step.text);
    } else if (step.type === 'choice') {
      const picked = await askChoice(tray, step.options, 'Choose your reply');
      addBubble(box, 'me', picked.text);
      record(step, picked);
      await sleep(350);
      coach(box, picked);
      box.scrollTop = box.scrollHeight;
      await sleep(900);
    } else if (step.type === 'switch') {
      await askChoice(tray, [{ text: step.text }], 'Continue');
    }
  }
}

function addComment(name, text, mine) {
  const list = $('#comments');
  const wrap = el('div', mine ? 'comment mine' : 'comment');
  wrap.appendChild(makeAvatar(name));
  const body = el('div', 'comment-body');
  const bubble = el('div', 'comment-bubble');
  bubble.appendChild(el('strong', '', name));
  bubble.appendChild(el('p', '', text));
  body.appendChild(bubble);
  body.appendChild(el('div', 'comment-meta', 'Like · Reply · Just now'));
  wrap.appendChild(body);
  list.appendChild(wrap);
  state.commentCount++;
  $('#comment-count').textContent = state.commentCount + (state.commentCount === 1 ? ' comment' : ' comments');
  const scroller = $('#fb-scroll');
  scroller.scrollTop = scroller.scrollHeight;
}

function renderPost(post) {
  const holder = $('#post-avatar');
  holder.innerHTML = '';
  holder.appendChild(makeAvatar(post.author, true));
  $('#post-author').textContent = post.author;
  $('#post-time').textContent = post.time;
  $('#post-text').textContent = post.text;
  $('#post-art').textContent = post.art;
  $('#post-reactions').textContent = '👍❤️ ' + post.reactions;
  $('#comments').innerHTML = '';
  state.commentCount = post.comments;
  $('#comment-count').textContent = post.comments + ' comments';
}

async function playFacebook() {
  const fb = state.data.facebook;
  const tray = $('#fb-tray');
  renderPost(fb.post);
  showScreen('screen-fb');
  $('#fb-scroll').scrollTop = 0;
  await sleep(900);

  for (const step of fb.steps) {
    if (step.type === 'note') {
      $('#comments').appendChild(el('div', 'note', step.text));
      await sleep(900);
    } else if (step.type === 'comment') {
      await sleep(900);
      addComment(step.author, step.text, false);
      await sleep(700);
    } else if (step.type === 'choice') {
      const picked = await askChoice(tray, step.options, 'Choose your comment');
      addComment(state.playerName, picked.text, true);
      record(step, picked);
      await sleep(350);
      coach($('#comments'), picked);
      const scroller = $('#fb-scroll');
      scroller.scrollTop = scroller.scrollHeight;
      await sleep(900);
    }
  }
}

function showResults() {
  const score = state.results.reduce((sum, r) => sum + r.picked.points, 0);
  const max = state.results.reduce((sum, r) => sum + r.best.points, 0);
  const pct = Math.round((score / max) * 100);
  const ranks = [...state.data.ranks].sort((a, b) => b.min - a.min);
  const rank = ranks.find((r) => pct >= r.min) || ranks[ranks.length - 1];

  $('#ring').style.setProperty('--pct', pct);
  $('#score-pct').textContent = pct + '%';
  $('#score-raw').textContent = score + ' / ' + max + ' pts';
  $('#rank-emoji').textContent = rank.emoji;
  $('#rank-title').textContent = rank.title;
  $('#rank-msg').textContent = rank.message;

  const list = $('#review-list');
  list.innerHTML = '';
  state.results.forEach((result, index) => {
    const tone = result.picked.points >= 8 ? 'good' : result.picked.points >= 4 ? 'ok' : 'bad';
    const item = el('div', 'item');
    const top = el('div', 'item-top');
    top.appendChild(el('span', '', (index + 1) + '. ' + result.topic));
    top.appendChild(el('span', 'pts ' + tone, result.picked.points + '/' + result.best.points));
    item.appendChild(top);
    item.appendChild(el('p', '', 'You: ' + result.picked.text));
    item.appendChild(el('p', 'tip', result.picked.tip));
    if (result.picked.points < result.best.points) {
      item.appendChild(el('p', 'better', 'Better: ' + result.best.text));
    }
    list.appendChild(item);
  });

  showScreen('screen-result');
  $('#screen-result').scrollTop = 0;
}

async function startGame() {
  const typed = $('#player-name').value.trim();
  state.playerName = typed || 'You';
  state.results = [];
  state.answered = 0;
  state.run++;
  updateProgress();
  try {
    await playChat();
    await playFacebook();
    await sleep(900);
    showResults();
  } catch (error) {
    if (error !== CANCELLED) throw error;
  }
}

// ---------- back button ----------
const leaveSheet = $('#leave-sheet');

function openLeaveSheet() {
  leaveSheet.hidden = false;
  $('#leave-stay').focus();
}

function closeLeaveSheet() {
  leaveSheet.hidden = true;
}

function stopGame() {
  state.run++; // any waiting animation or reply choice stops here
  if (state.rejectPending) state.rejectPending();
  state.rejectPending = null;
  ['#chat-tray', '#fb-tray'].forEach((id) => {
    $(id).classList.remove('open');
    $(id).innerHTML = '';
  });
  $('#messages').innerHTML = '';
  $('#comments').innerHTML = '';
  state.results = [];
  state.answered = 0;
  updateProgress();
}

document.querySelectorAll('[data-leave]').forEach((button) => button.addEventListener('click', openLeaveSheet));
$('#leave-stay').addEventListener('click', closeLeaveSheet);
$('#leave-restart').addEventListener('click', () => {
  closeLeaveSheet();
  stopGame();
  showScreen('screen-start');
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !leaveSheet.hidden) closeLeaveSheet();
});

async function init() {
  const startButton = $('#start-btn');
  try {
    const response = await fetch('db.json');
    if (!response.ok) throw new Error('bad response');
    state.data = await response.json();
  } catch (error) {
    // Browsers block fetch() when a page is opened straight from a file, so use the bundled copy.
    if (window.OEC_DB) {
      state.data = window.OEC_DB;
    } else {
      $('#load-error').textContent =
        "Couldn't load db.json. Serve this folder locally (e.g. npx serve or python3 -m http.server) and open it from there.";
      return;
    }
  }
  state.total = countChoices(state.data);
  $('#game-title').textContent = state.data.meta.title;
  $('#game-subtitle').textContent = state.data.meta.subtitle;
  startButton.disabled = false;
  startButton.addEventListener('click', startGame);
  $('#again-btn').addEventListener('click', () => showScreen('screen-start'));
}

init();
