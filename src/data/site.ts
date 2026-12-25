// The words on the home page. Edit these, save, and the site updates.

export const site = {
  title: 'Stella Migmar',
  description:
    'Stella Migmar studies engineering at McMaster University and builds robots, gadgets, and the firmware that brings them to life.',
};

export const contact = [
  { label: 'github', href: 'https://github.com/st7lla' },
  { label: 'linkedin', href: 'https://www.linkedin.com/in/stella-migmar-b07a18280/' },
];

const link = (href: string, text: string) =>
  `<strong><a href="${href}" target="_blank" rel="noopener">${text}</a></strong>`;

const wealthsimple = link('https://www.wealthsimple.com', 'wealthsimple');
const codeNext = link(
  'https://services.google.com/fh/files/misc/affiliate_code_next_application_faqs.pdf',
  'google code next',
);
const robotics = link('https://frc-events.firstinspires.org/team/1310', 'first robotics 1310');

/** Each entry is one paragraph. <strong> makes words bold white. */
export const intro: string[] = [
  'i’m from toronto, and i study engineering at <strong>mcmaster university</strong>. i build robots, gadgets, and the firmware that brings them to life.',
  `before that, i interned at ${wealthsimple}, founded canada’s first ${codeNext} chapter, and was technical lead of ${robotics}.`,
  'during my gap year before school i danced competitively, and i <strong>love</strong> going to concerts! i’m also a big fan of both <strong>f1</strong> and <strong>hockey</strong>!',
  'i enjoy working on things that matter and i take pride in what i do.',
];
