/* CTF-арена: задания, динамическое начисление очков, персональные флаги */

export type Challenge = {
  id: string;
  title: string;
  category: 'web' | 'crypto' | 'pwn' | 'reverse' | 'forensics' | 'misc' | 'osint';
  basePoints: number;
  solves: number;
  level: number;          // уровень сложности (0-5)
  desc: string;
  hint: string;
  labType: string;
};

export const challenges: Challenge[] = [
  { id: 'c1', title: 'Первый заголовок', category: 'web', basePoints: 100, solves: 412, level: 1,
    desc: 'Сервер отдаёт секрет в необычном HTTP-заголовке. Найдите его на своём стенде и заверните в флаг.',
    hint: 'curl -i покажет все заголовки, не только тело ответа.', labType: 'Vulnerable Target' },
  { id: 'c2', title: 'Кука без печенья', category: 'web', basePoints: 150, solves: 233, level: 2,
    desc: 'Сессионная cookie подписана небезопасно. Подделайте её и получите доступ к /admin.',
    hint: 'Проверьте алгоритм подписи и возможность alg=none.', labType: 'Vulnerable Target' },
  { id: 'c3', title: 'Сквозной SQL', category: 'web', basePoints: 200, saves: 0, solves: 178, level: 2,
    desc: 'Форма поиска на стенде магазина. Достаньте содержимое таблицы notes через инъекцию.',
    hint: 'ORDER BY подскажет число колонок.', labType: 'Vulnerable Target' } as Challenge,
  { id: 'c4', title: 'Повтор, повтор', category: 'crypto', basePoints: 250, solves: 96, level: 3,
    desc: 'Один раз поймайте токен, примените его дважды. Где защита от replay?',
    hint: 'Nonce должен быть одноразовым — проверьте серверную проверку.', labType: 'Lab: протокол' },
  { id: 'c5', title: 'Странный PE', category: 'reverse', basePoints: 300, solves: 61, level: 4,
    desc: 'Одноразовая VM без сети: найдите, как бинарник прячет строку пароля.',
    hint: 'Строки, XOR с константой, xxd — ваше всё.', labType: 'Forensics Pack' },
  { id: 'c6', title: 'PCAP: кто писал', category: 'forensics', basePoints: 300, solves: 54, level: 4,
    desc: 'Дамп трафика учебного стенда. Найдите переданный по HTTP файл и извлеките флаг.',
    hint: 'Follow TCP stream в Wireshark.', labType: 'Forensics Pack' },
  { id: 'c7', title: 'Цифровая тень АО «Ветер»', category: 'osint', basePoints: 200, solves: 141, level: 3,
    desc: 'Только вымышленная организация платформы: соберите из публичных учебных источников три утечки и домен-двойник.',
    hint: 'Начните с WHOIS и Wayback-копий учебного домена.', labType: 'OSINT-кейс' },
  { id: 'c8', title: 'Сигнал в шуме', category: 'misc', basePoints: 175, saves: 0, solves: 120, level: 3,
    desc: 'Поток синтетических логов SOC-симулятора. Классифицируйте инцидент и найдите C2-домен.',
    hint: 'Корреляция редких DNS-запросов с всплеском ошибок логина.', labType: 'SOC Simulator' } as Challenge,
];

/* персональный флаг: детерминирован по пользователю и заданию */
export function flagFor(userId: string, chalId: string): string {
  let h = 0x811c9dc5;
  const seed = `${userId}|${chalId}|secdev-academy`;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  let h2 = 0x9e3779b9;
  for (let i = seed.length - 1; i >= 0; i--) {
    h2 ^= seed.charCodeAt(i) * 31;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `SD{${h.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}}`;
}

/* динамические очки: падают по числу решений */
export function dynamicPoints(ch: Challenge): number {
  const drop = ch.basePoints * 0.6 * (ch.solves / (ch.solves + 150));
  return Math.max(50, Math.round((ch.basePoints - drop) / 5) * 5);
}

export const categories = ['web', 'crypto', 'pwn', 'reverse', 'forensics', 'misc', 'osint'] as const;

export type Team = { rank: number; team: string; score: number; solves: number; me?: boolean };

export const scoreboard: Team[] = [
  { rank: 1, team: 'segment_fault', score: 8420, solves: 27 },
  { rank: 2, team: 'Blue Berets', score: 7980, solves: 25 },
  { rank: 3, team: 'osint_maniacs', score: 7315, solves: 24 },
  { rank: 4, team: 'null_pointer', score: 6940, solves: 22 },
  { rank: 5, team: 'Ваша команда', score: 5120, solves: 16, me: true },
  { rank: 6, team: 'packet_gremlins', score: 4870, solves: 15 },
  { rank: 7, team: 'sudo rm -rf', score: 4390, solves: 14 },
  { rank: 8, team: 'cipherpunks', score: 4010, solves: 13 },
];

export const ctfFormats = [
  { name: 'Jeopardy', desc: 'Задания по категориям в свободном порядке, динамические очки.' },
  { name: 'Attack-Defense', desc: 'Каждая команда защищает свой стенд и атакует чужие (с 3 уровня).' },
  { name: 'King of the Hill', desc: 'Общая мишень: удерживай контроль дольше других.' },
  { name: 'Blue Team Defense', desc: 'Оборона стенда, детект атак, отчёт о инциденте.' },
  { name: 'OSINT-квесты', desc: 'Разведка на вымышленных персонах и организациях платформы.' },
];
