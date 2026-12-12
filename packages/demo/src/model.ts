import { events, session, type DemoEvent } from './session.ts';
export function resolveEvent(id: string | null): {
  event: DemoEvent;
  notice: string;
} {
  const event = events.find((event) => event.id === id);
  return {
    event: event ?? events[0],
    notice:
      id && !event
        ? 'That demo event was not found. Showing the meteor example.'
        : '',
  };
}
export function advanceTime(
  time: number,
  delta: number,
  speed: number,
): { time: number; ended: boolean } {
  const next = Math.min(
    session.duration,
    Math.max(0, time) + Math.max(0, delta) * speed,
  );
  return { time: next, ended: next >= session.duration };
}
export function answerWonder(question: string, eventId: string): string {
  const text = question.trim().toLowerCase();
  const event = resolveEvent(eventId).event;
  if (!text) return 'Please enter a question about the selected example.';
  if (
    /\b(certain|uncertain|confidence|sure|evidence|identify|identification)\b/.test(
      text,
    )
  )
    return event.uncertainty + ' ' + event.interpretation;
  if (
    /\b(what happened|what is this|explain|meteor|satellite|cloud|flash|streak|why|how does)\b/.test(
      text,
    )
  )
    return event.explanation;
  if (/\b(real|simulated|simulation|data|live)\b/.test(text))
    return 'All sky imagery and events in this session are simulated. These are authored explanations, not live analysis. Nothing here is a scientific measurement.';
  return 'Wonder is a scripted demo, so I cannot answer that question. Try “What happened?”, “How certain are you?”, or “Is this real data?” about the selected event.';
}
