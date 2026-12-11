import { allModules } from '../data/curriculum';

export { allModules };

export const labTemplatesNoteless = [
  { id: 'flask-api', name: 'Vulnerable Flask API', tech: 'Docker Compose', note: '2 сервиса: API + Postgres, флаг в БД' },
  { id: 'xss-play', name: 'Node XSS playground', tech: 'Docker', note: 'Хранит комментарии, выводит через innerHTML' },
  { id: 'ad-lab', name: 'Active Directory mini-lab', tech: 'Terraform + KVM', note: 'DC + 2 рабочие станции, 3 пользователя' },
  { id: 'soc-stream', name: 'SOC log stream', tech: 'Docker Compose', note: 'nginx + auth + 5000 синтетических строк' },
  { id: 'osint-net', name: 'OSINT mini-network', tech: 'Docker Compose', note: '8 вымышленных сайтов, whois, соцсети' },
];
