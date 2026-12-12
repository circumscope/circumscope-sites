import {
  events,
  formatTime,
  project,
  session,
  type DemoEvent,
} from '@circumscope/demo/session';
import {
  resolveEvent,
  advanceTime,
  answerWonder,
} from '@circumscope/demo/model';

const element = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const slider = element<HTMLInputElement>('time-slider');
const playButton = element<HTMLButtonElement>('play-pause');
const speed = element<HTMLSelectElement>('speed');
const initial = resolveEvent(new URLSearchParams(location.search).get('event'));
let current: DemoEvent = initial.event;
let time: number = current.time;
let playing = false;
let frame = 0;
let last = 0;
const notice = element('event-notice');
const sky = document.getElementById('sky')!;
function sizeMarkerTargets() {
  const width = sky.getBoundingClientRect().width;
  if (!width) return;
  sky.querySelectorAll('[data-marker-target]').forEach((target) => {
    target.setAttribute('r', String(Math.max(22, (22 * 600) / width)));
  });
}
new ResizeObserver(sizeMarkerTargets).observe(sky);
sizeMarkerTargets();
if (initial.notice) {
  notice.textContent = initial.notice;
  notice.hidden = false;
}

function updateEvidence(event: DemoEvent) {
  current = event;
  for (const [id, value] of Object.entries({
    'insight-title': event.name,
    'event-kind': event.kind,
    'detail-time': `${formatTime(event.time)} EST · Authored event`,
    observation: event.observation,
    interpretation: event.interpretation,
    uncertainty: event.uncertainty,
  }))
    element(id).textContent = value;
  document
    .querySelectorAll<HTMLElement | SVGElement>('[data-event]')
    .forEach((button) =>
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.event === event.id),
      ),
    );
  const index = events.findIndex((e) => e.id === event.id);
  element<HTMLButtonElement>('previous-event').disabled = index === 0;
  element<HTMLButtonElement>('next-event').disabled =
    index === events.length - 1;
}
function renderTime() {
  const formatted = formatTime(time);
  slider.value = String(Math.floor(time));
  slider.setAttribute('aria-valuetext', `${formatted} EST`);
  element('time-output').textContent = formatted;
  element('sky-time').textContent = `${formatted} EST`;
  document
    .getElementById('star-field')
    ?.setAttribute(
      'transform',
      `rotate(${((time - 720) / 3600) * 15} 300 300)`,
    );
  document
    .getElementById('layer-constellations')
    ?.setAttribute(
      'transform',
      `rotate(${((time - 720) / 3600) * 15} 300 300)`,
    );
  document
    .getElementById('cloud-patch')
    ?.setAttribute('transform', `translate(${(time - 2400) / 40} 0)`);
  document
    .getElementById('cloud-patch')
    ?.setAttribute(
      'opacity',
      String(0.04 + 0.14 * Math.max(0, 1 - Math.abs(time - 2400) / 600)),
    );
  const p = project(current.azimuth, current.altitude);
  const trail = document.getElementById('moving-trail');
  trail?.setAttribute('d', `M${p.x - 48} ${p.y + 28}L${p.x} ${p.y}`);
  trail?.setAttribute(
    'opacity',
    String(
      current.id === 'meteor'
        ? Math.max(0, 1 - Math.abs(time - current.time) / 8)
        : 0,
    ),
  );
  const satellite = events.find((event) => event.id === 'satellite')!;
  const center = project(satellite.azimuth, satellite.altitude);
  const progress = Math.max(
    0,
    Math.min(1, (time - satellite.time + 180) / 360),
  );
  const point = document.getElementById('satellite-point');
  point?.setAttribute('cx', String(center.x - 48 + 96 * progress));
  point?.setAttribute(
    'cy',
    String(
      (1 - progress) ** 2 * (center.y + 28) +
        2 * (1 - progress) * progress * (center.y - 8) +
        progress ** 2 * (center.y - 34),
    ),
  );
  point?.setAttribute(
    'opacity',
    Math.abs(time - satellite.time) <= 180 ? '1' : '0',
  );
  const unresolved = events.find((event) => event.id === 'unknown')!;
  const flashPosition = project(unresolved.azimuth, unresolved.altitude);
  const flash = document.getElementById('unresolved-flash');
  flash?.setAttribute('cx', String(flashPosition.x));
  flash?.setAttribute('cy', String(flashPosition.y));
  flash?.setAttribute(
    'opacity',
    String(Math.max(0, 1 - Math.abs(time - unresolved.time) / 6)),
  );
}
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  playButton.textContent = 'Play';
  element('playback-status').textContent = 'Paused';
}
function select(event: DemoEvent, share = false) {
  stop();
  updateEvidence(event);
  time = event.time;
  renderTime();
  if (share) {
    const url = new URL(location.href);
    url.searchParams.set('event', event.id);
    history.replaceState(null, '', url);
    notice.hidden = true;
  }
}
function nearest() {
  return events.reduce(
    (best, event) =>
      Math.abs(event.time - time) < Math.abs(best.time - time) ? event : best,
    events[0] as DemoEvent,
  );
}
function tick(now: number) {
  if (!playing) return;
  const delta = Math.min((now - last) / 1000, 1);
  last = now;
  const next = advanceTime(time, delta, Number(speed.value));
  time = next.time;
  const event = nearest();
  if (event.id !== current.id) updateEvidence(event);
  renderTime();
  if (next.ended) {
    stop();
    element('playback-status').textContent = 'Session ended';
    return;
  }
  frame = requestAnimationFrame(tick);
}
playButton.addEventListener('click', () => {
  if (playing) {
    stop();
    return;
  }
  if (time >= session.duration) time = 0;
  playing = true;
  last = performance.now();
  playButton.textContent = 'Pause';
  element('playback-status').textContent = 'Playing simulation';
  frame = requestAnimationFrame(tick);
});
slider.addEventListener('input', () => {
  stop();
  time = Number(slider.value);
  updateEvidence(nearest());
  renderTime();
});
element('previous-event').addEventListener('click', () => {
  const i = events.findIndex((e) => e.id === current.id);
  if (i > 0) select(events[i - 1], true);
});
element('next-event').addEventListener('click', () => {
  const i = events.findIndex((e) => e.id === current.id);
  if (i < events.length - 1) select(events[i + 1], true);
});
document
  .querySelectorAll<HTMLElement | SVGElement>('[data-event]')
  .forEach((button) => {
    const choose = () =>
      select(resolveEvent(button.dataset.event ?? null).event, true);
    button.addEventListener('click', choose);
    if (button.tagName.toLowerCase() === 'g')
      button.addEventListener('keydown', (event) => {
        const key = event as KeyboardEvent;
        if (key.key === 'Enter' || key.key === ' ') {
          key.preventDefault();
          choose();
        }
      });
  });
document.querySelectorAll<HTMLInputElement>('[data-layer]').forEach((input) =>
  input.addEventListener('change', () => {
    const layer = document.getElementById(`layer-${input.dataset.layer}`);
    if (layer) layer.setAttribute('display', input.checked ? 'inline' : 'none');
  }),
);
const question = element<HTMLTextAreaElement>('wonder-input');
const error = element('wonder-error');
function ask(text: string) {
  if (!text.trim()) {
    error.textContent = answerWonder('', current.id);
    error.hidden = false;
    question.setAttribute('aria-invalid', 'true');
    question.focus();
    return;
  }
  error.hidden = true;
  question.removeAttribute('aria-invalid');
  const message = document.createElement('div');
  message.className = 'answer';
  const prompt = document.createElement('strong');
  prompt.textContent = `${current.kind} · ${text.trim()}`;
  const answer = document.createElement('p');
  answer.textContent = answerWonder(text, current.id);
  message.append(prompt, answer);
  element('conversation').append(message);
  question.value = '';
  // Keep the local transcript bounded during long visits without saving or transmitting it.
  while (element('conversation').children.length > 8)
    element('conversation').firstElementChild?.remove();
}
element<HTMLFormElement>('wonder-form').addEventListener('submit', (event) => {
  event.preventDefault();
  ask(question.value);
});
document
  .querySelectorAll<HTMLButtonElement>('[data-question]')
  .forEach((button) =>
    button.addEventListener('click', () => ask(button.dataset.question ?? '')),
  );
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
});
select(current);
