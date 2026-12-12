// Authored examples, never measurements. Private demonstration data, not a service contract.
export const events = [
  {
    id: 'meteor',
    name: 'A brief streak of light',
    kind: 'Meteor example',
    time: 720,
    azimuth: 58,
    altitude: 54,
    observation:
      'A short, bright streak crosses the northeast portion of this simulated sky. The authored scene shows a brief trail fading behind it.',
    interpretation:
      'This scenario was authored as a meteor. In a real recording, apparent duration and motion would be evidence to examine, not proof of identity.',
    uncertainty:
      'Synthetic frames and an illustrative track. No instrument measured the speed, distance, brightness, or trajectory.',
    explanation:
      'This is a simulated meteor: an authored example of a brief luminous streak. A real meteor’s visible light is associated with a fast-moving meteoroid interacting with the atmosphere. We would inspect the original frames and timing before drawing conclusions.',
  },
  {
    id: 'satellite',
    name: 'A steady traveler',
    kind: 'Satellite-like example',
    time: 1560,
    azimuth: 232,
    altitude: 65,
    observation:
      'A point moves steadily along an authored track. The synthetic sequence presents a longer passage than the meteor example.',
    interpretation:
      'The scenario illustrates a satellite-like passage. A real identification would need accurate timing, a calibrated path, and comparison with reliable orbital predictions.',
    uncertainty:
      'No satellite catalog or ephemeris is connected. This is not an identification of a particular spacecraft.',
    explanation:
      'The simulated satellite-like event illustrates steady apparent motion. A longer, smooth passage can suggest a satellite, but that alone does not identify one. Accurate timestamps, a calibrated sky position, and orbital predictions would help test the idea.',
  },
  {
    id: 'cloud',
    name: 'The sky changes its texture',
    kind: 'Cloud example',
    time: 2400,
    azimuth: 130,
    altitude: 38,
    observation:
      'A translucent synthetic patch moves over part of the star field, making the background stars less visible.',
    interpretation:
      'This is an authored illustration of passing cloud. In real imagery, exposure changes, condensation, and obstruction can also affect apparent transparency.',
    uncertainty:
      'Opacity and movement are artistic parameters, not measurements of cloud cover, altitude, or weather.',
    explanation:
      'This scene illustrates cloud reducing the visibility of background stars. In a real recording, we would compare multiple frames and camera settings. Condensation or changing exposure can also alter the appearance; the synthetic scene does not measure weather.',
  },
  {
    id: 'unknown',
    name: 'A question still open',
    kind: 'Unresolved example',
    time: 3180,
    azimuth: 310,
    altitude: 27,
    observation:
      'A small, isolated flash appears in one part of the synthetic field. The authored example provides too little context for an identification.',
    interpretation:
      'Unresolved. A short flash alone does not establish a meteor, satellite, reflection, insect, or camera artifact.',
    uncertainty:
      'We cannot identify the source from this example. More original frames, timing information, and independent observations would be useful.',
    explanation:
      'We cannot identify this unresolved example from the available context. That is a useful answer: preserve the observation, list plausible explanations, and say what additional evidence could distinguish them. Here every frame is synthetic, so no physical source can be inferred.',
  },
] as const;
export type DemoEvent = (typeof events)[number];
export const session = {
  duration: 3600,
  date: 'December 11, 2026',
  location: 'Example site · 40° N, 75° W',
  timezone: 'EST (UTC−05:00)',
};
export function formatTime(seconds: number): string {
  const minute = Math.floor(seconds / 60);
  const hour = 9 + Math.floor(minute / 60);
  return `${hour}:${String(minute % 60).padStart(2, '0')}:${String(Math.floor(seconds) % 60).padStart(2, '0')} PM`;
}
export function project(
  azimuth: number,
  altitude: number,
): { x: number; y: number } {
  const r = ((90 - altitude) / 90) * 250;
  const a = (azimuth * Math.PI) / 180;
  return { x: 300 + r * Math.sin(a), y: 300 - r * Math.cos(a) };
}
