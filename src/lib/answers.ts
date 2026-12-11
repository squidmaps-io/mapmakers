/**
 * Short, data-derived answers to the questions people ask about map makers ("which are free?"),
 * shown on the page and in /index.md. Built only from tools.json, so they can't drift from the cards.
 */
import { RENDERERS, publishedTools, type Tool } from '../data/tools';

export interface Answer {
  id: string;
  question: string;
  /** One sentence that answers the question on its own. */
  summary: string;
  groups: { label: string; tools: Tool[] }[];
}

const names = (tools: Tool[]) => tools.map((t) => t.name);
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

export function quickAnswers(): Answer[] {
  const tools = publishedTools();
  const by = (kind: Tool['free']) => tools.filter((t) => t.free === kind);
  const free = by('free');
  const freemium = by('freemium');
  const trial = by('trial');
  const libraries = RENDERERS.map((r) => ({ label: r, tools: tools.filter((t) => t.renderer?.includes(r)) })).filter((g) => g.tools.length);

  return [
    {
      id: 'free',
      question: 'Which web map makers are free?',
      summary: `${free.length} are completely free (${list(names(free))}), and ${freemium.length} more have a free plan you can keep using alongside paid plans.`,
      groups: [
        { label: 'Completely free', tools: free },
        { label: 'Free plan', tools: freemium },
      ],
    },
    {
      id: 'trial',
      question: 'Which have only a free trial?',
      summary: `${trial.length} are paid after a time-limited free trial, with no free plan: ${list(names(trial))}.`,
      groups: [{ label: 'Free trial, then paid', tools: trial }],
    },
    {
      id: 'libraries',
      question: 'Which map library does each one use?',
      summary: `Seen on live maps: ${list(libraries.map((g) => `${g.label} (${g.tools.length})`))}. Some tools use more than one.`,
      groups: libraries,
    },
  ];
}
