export interface ResumeEntry { title: string; organization?: string; period?: string; description?: string }
export interface PersonalData {
  biography: string[];
  contact: { email?: string; github?: string; linkedin?: string };
  resume: { summary: string; experience: ResumeEntry[]; education: ResumeEntry[]; skills: string[]; pdf?: string };
}
export const personal: PersonalData = {
  biography: [
    'I studied architecture,\nthen wandered into code.\nThe plan was fairly simple.\nThe plan is now out of date.',
    'I build things, follow questions,\nand occasionally return.\nA few findings are collected here.\nThe rest are still in orbit.',
  ],
  contact: {},
  resume: {
    summary: 'I studied architecture, then wandered into code.',
    experience: [], education: [], skills: [],
    // Add a real file under public/ and set pdf to its root-relative URL.
  },
};
