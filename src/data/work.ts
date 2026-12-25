// The list on the work page. The first one starts open.

export interface Job {
  name: string;
  role: string;
  about: string;
}

export const work: Job[] = [
  {
    name: 'mcmaster ieee',
    role: 'roboticist',
    about:
      'firmware, embedded systems and controls for the bionic arm team, which is working towards a full humanoid robot.',
  },
  {
    name: 'wealthsimple',
    role: 'software, data, product',
    about:
      'three internships: software engineering on ai experiences, data science on cash & cards payments (including its first kids’ credit cards), and product on options and margin.',
  },
  {
    name: 'google code next',
    role: 'founder',
    about:
      'awarded a $50k grant from google, and ran a hardware makerspace for two years. taught pcb design, electronics, and javascript.',
  },
  {
    name: 'first robotics 1310',
    role: 'technical lead',
    about:
      'led the robot’s electrical and pneumatics. we placed 2nd of 120+ teams at the 2024 ontario district championship.',
  },
];
