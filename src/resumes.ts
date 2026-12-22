// The five templates, each with page one of its sample resume and the PDF it comes from.
import anchor from './assets/anchor.png';
import flow from './assets/flow.png';
import split from './assets/split.png';
import stack from './assets/stack.png';
import timeline from './assets/timeline.png';

export const resumes = {
  flow: { name: 'Flow', picture: flow, pdf: '/samples/alex-morgan-flow.pdf' },
  anchor: { name: 'Anchor', picture: anchor, pdf: '/samples/alex-morgan-anchor.pdf' },
  stack: { name: 'Stack', picture: stack, pdf: '/samples/alex-morgan-stack.pdf' },
  split: { name: 'Split', picture: split, pdf: '/samples/alex-morgan-split.pdf' },
  timeline: { name: 'Timeline', picture: timeline, pdf: '/samples/alex-morgan-timeline.pdf' },
};

export type TemplateId = keyof typeof resumes;
