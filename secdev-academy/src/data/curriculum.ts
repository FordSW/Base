/* SecDev Academy — учебная программа (данные демонстрационного стенда) */

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'code'; lang: string; code: string }
  | { t: 'callout'; kind: 'info' | 'warn' | 'danger' | 'sec' | 'ok'; title: string; text: string }
  | { t: 'list'; items: string[] }
  | { t: 'quiz'; q: string; options: string[]; correct: number; explain: string };

export type CheckResult = { ok: boolean; tests: { name: string; pass: boolean; msg?: string }[] };

export type Task = {
  id: string;
  title: string;
  brief: string;
  starter: string;
  xp: number;
  check: (code: string) => CheckResult;
};

export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  blocks: Block[];
  task?: Task;
};

export type Module = {
  id: string;
  level: number;
  track: 'backend' | 'security';
  title: string;
  topics: string[];
  mirror: string;
  lab: string;
  lessons: Lesson[];
  secondLang?: string;
};

export const levels = [
  { n: 0, name: 'Старт', dur: '1 мес', out: 'Терминал, файлы, интернет, безопасная работа с паролями и почтой', gate: 'Тест + настройка рабочего окружения' },
  { n: 1, name: 'Основы', dur: '3 мес', out: 'Python, Git, HTTP, SQL, Linux, первое веб-приложение, основы угроз', gate: 'Мини-проект: заметки с авторизацией' },
  { n: 2, name: 'Практик', dur: '4 мес', out: 'REST API, БД, тесты, Docker, OWASP Top 10 «найти и починить»', gate: 'Проект: API магазина + отчёт об уязвимостях' },
  { n: 3, name: 'Специалист', dur: '5 мес', out: 'Архитектура сервисов, очереди, CI/CD, пентест веб-приложений, Blue Team, OSINT', gate: 'Проект: микросервисы + пентест чужого стенда' },
  { n: 4, name: 'Эксперт', dur: '6 мес', out: 'Высокие нагрузки, threat modeling, Cloud/K8s security, реверс и форензика', gate: 'Проект: защищённая платформа + red/blue учения' },
  { n: 5, name: 'Senior', dur: 'постоянно', out: 'Проектирование безопасных систем, риски, наставничество, исследования', gate: 'Публичный вклад: CVE, доклад или open source' },
];

/* ——— вспомогательные конструкторы уроков ——— */
const p = (text: string): Block => ({ t: 'p', text });
const h = (text: string): Block => ({ t: 'h', text });
const code = (lang: string, c: string): Block => ({ t: 'code', lang, code: c });
const callout = (kind: 'info' | 'warn' | 'danger' | 'sec' | 'ok', title: string, text: string): Block => ({ t: 'callout', kind, title, text });
const list = (items: string[]): Block => ({ t: 'list', items });
const quiz = (q: string, options: string[], correct: number, explain: string): Block => ({ t: 'quiz', q, options, correct, explain });

function stubLesson(id: string, title: string, mirror: string): Lesson {
  return {
    id, title, minutes: 12,
    blocks: [
      p(`В этом уроке — ключевые идеи темы «${title}». Платформа сочетает теорию, короткие примеры и практику в браузере: ничего не нужно устанавливать на свой компьютер.`),
      h('Что вы изучите'),
      list([
        'базовые понятия и типичные ошибки практики;',
        'как тема связана с реальной работой backend-инженера;',
        `зеркало безопасности: ${mirror}`,
      ]),
      callout('sec', 'Зеркало безопасности', mirror),
      p('После теории закрепите материал мини-тестом и заданием в редакторе кода. Автопроверка вернёт результат сразу, а слабые темы попадут в персональный план на неделю.'),
      quiz(
        `Что относится к теме «${title}» в контексте платформы?`,
        ['Только запоминание терминов', 'Практика в лаборатории + анализ типичных ошибок', 'Работа на чужих системах', 'Ничего из перечисленного'],
        1,
        'Каждый модуль — это теория, задания с автопроверкой и лаборатория; атакующие навыки отрабатываются только на учебных мишенях платформы.'
      ),
    ],
  };
}

/* ——— задания с автопроверкой (regex-детекторы состояния) ——— */

const taskEval: Task = {
  id: 'py-eval',
  title: 'Уберите небезопасный eval',
  brief: 'Функция вычисляет математическое выражение через eval — это классическая инъекция. Перепишите её безопасно: разрешённые операции только + - * / и скобки, никаких вызовов функций и импортов.',
  xp: 60,
  starter: `def calc(expr: str) -> float:
    # TODO: замените eval на безопасный разбор
    return eval(expr)
`,
  check: (src): CheckResult => {
    const noEval = !/\beval\s*\(/.test(src);
    const noExec = !/\bexec\s*\(/.test(src);
    const hasParse = /ast\.|tokenize|re\.sub|shunting|\bparse\b|split\(/i.test(src);
    const hasWhitelist = /[\d\s]+\s*[+\-*/]\s*[\d(]/.test(src) || /allow|whitelist|permit/i.test(src);
    const tests = [
      { name: 'вызов eval отсутствует', pass: noEval, msg: 'найден eval( — оставьте только безопасный разбор' },
      { name: 'вызов exec отсутствует', pass: noExec },
      { name: 'реализован разбор выражения', pass: hasParse, msg: 'используйте ast.literal_eval, токенизацию или пошаговый разбор' },
      { name: 'есть ограничение допустимых операций', pass: hasWhitelist },
    ];
    return { ok: tests.every(t => t.pass), tests };
  },
};

const taskSqli: Task = {
  id: 'sql-injection',
  title: 'Закройте SQL-инъекцию',
  brief: 'Пользователь ищет товар по названию. Запрос собирается f-строкой — злоумышленник вводит \' OR 1=1 -- и получает всю таблицу. Переведите запрос на параметризованный вызов.',
  xp: 70,
  starter: `def search_products(db, name: str):
    # TODO: уберите подстановку строки в SQL
    query = f"SELECT id, name, price FROM products WHERE name = '%{name}%'"
    return db.execute(query).fetchall()
`,
  check: (src): CheckResult => {
    const noFString = !/f["'].*SELECT[\s\S]*\{/.test(src) && !/\.format\s*\(/.test(src);
    const noConcat = !/(SELECT[\s\S]{0,120})\s*\+\s*\w+/.test(src);
    const hasParams = /%\s*s|%\s*\(|\?\s*|:name|\$\d|params=|parameters=|execute\s*\(\s*["'][^"']*["']\s*,/.test(src);
    const hasQuery = /SELECT/i.test(src);
    const tests = [
      { name: 'запрос не собирается f-строкой', pass: noFString, msg: 'f-string с подстановкой name — это инъекция' },
      { name: 'нет конкатенации в запрос', pass: noConcat },
      { name: 'используются параметры запроса', pass: hasParams, msg: 'передайте name отдельным аргументом: execute(sql, {"name": name})' },
      { name: 'SQL-запрос сохранён', pass: hasQuery },
    ];
    return { ok: tests.every(t => t.pass), tests };
  },
};

const taskIdor: Task = {
  id: 'idor-fix',
  title: 'Проверка владения заметкой (IDOR)',
  brief: 'Эндпоинт GET /notes/{id} отдаёт любую заметку по id — это IDOR. Дополните функцию: заметка должна отдаваться только её владельцу, иначе 404 (чтобы не перебирать id).',
  xp: 80,
  starter: `from fastapi import HTTPException

def get_note(note_id: int, current_user: User):
    note = db.get(Note, note_id)
    # TODO: проверьте владение и верните 404, если чужая
    return note
`,
  check: (src): CheckResult => {
    const ownership = /(note\.(user|owner|author)[\w.]*)\s*(==|is)\s*current_user|current_user\.(id|username)\s*(==|is)\s*note\.(user|owner|author)/.test(src);
    const raises404 = /404/.test(src) && /raise|HTTPException/.test(src);
    const noBlindReturn = !/return note\s*\n\s*return/.test(src);
    const tests = [
      { name: 'есть проверка владельца', pass: ownership, msg: 'сравните note.user_id с current_user.id' },
      { name: 'при чужой заметке — 404', pass: raises404, msg: 'бросьте HTTPException(status_code=404)' },
      { name: 'нет безусловного возврата до проверки', pass: noBlindReturn },
    ];
    return { ok: tests.every(t => t.pass), tests };
  },
};

const taskHash: Task = {
  id: 'pw-hash',
  title: 'Хэширование паролей',
  brief: 'Сервис хранит пароли как md5 — это мгновенно взламается по таблицам. Замените на Argon2id (или bcrypt с настройками по умолчанию библиотеки) и добавьте проверку пароля.',
  xp: 70,
  starter: `import hashlib

def hash_password(pw: str) -> str:
    # TODO: md5 небезопасен для паролей
    return hashlib.md5(pw.encode()).hexdigest()

def verify(pw: str, stored: str) -> bool:
    return hash_password(pw) == stored
`,
  check: (src): CheckResult => {
    const noMd5 = !/md5\s*\(/.test(src);
    const noSha1 = !/sha1\s*\(/.test(src);
    const noPlainCompare = !/(==|!=)\s*stored|stored\s*(==|!=)/.test(src.replace(/verify[\s\S]*/,'')) || /argon2|bcrypt|pbkdf2|scrypt|checkpw|verify\(/i.test(src);
    const hasKdf = /argon2|bcrypt|pbkdf2_hmac|scrypt|kdf/i.test(src);
    const hasVerify = /def verify/.test(src) && /(checkpw|verify|compare_digest|argon2|bcrypt)/i.test(src);
    const tests = [
      { name: 'md5 не используется', pass: noMd5, msg: 'md5 годится для контрольных сумм, не для паролей' },
      { name: 'sha1 не используется', pass: noSha1 },
      { name: 'выбран современный KDF', pass: hasKdf, msg: 'argon2id / bcrypt / scrypt / pbkdf2' },
      { name: 'пароль проверяется через специальную функцию', pass: hasVerify },
    ];
    return { ok: tests.every(t => t.pass), tests };
  },
};

const taskXss: Task = {
  id: 'xss-fix',
  title: 'Закройте XSS в комментарии',
  brief: 'Фронтенд вставляет комментарий через innerHTML — выполнится любой <script>. Безопасно выведите текст пользователя на страницу.',
  xp: 65,
  starter: `// TODO: небезопасная вставка пользовательского текста
function renderComment(el, comment) {
  el.innerHTML = comment.text;
}
`,
  check: (src): CheckResult => {
    const noInnerHtml = !/\.innerHTML\s*=/.test(src) || /textContent|innerText|createTextNode|escape|sanitize/i.test(src);
    const usesSafe = /textContent|innerText|createTextNode/.test(src);
    const noEvalStyle = !/document\.write|insertAdjacentHTML\s*\(\s*['"]beforeend['"]\s*,\s*comment/.test(src);
    const tests = [
      { name: 'innerHTML с пользовательским текстом убран', pass: noInnerHtml, msg: 'используйте textContent' },
      { name: 'применён безопасный способ вставки', pass: usesSafe, msg: 'el.textContent = comment.text' },
      { name: 'нет document.write / опасного insertAdjacentHTML', pass: noEvalStyle },
    ];
    return { ok: tests.every(t => t.pass), tests };
  },
};

const taskRace: Task = {
  id: 'idempotency',
  title: 'Идемпотентность платежа',
  brief: 'Двойной клик по кнопке оплаты создаёт две операции. Добавьте идемпотентный ключ: повтор с тем же ключом возвращает результат первой операции, а не списывает деньги второй раз.',
  xp: 90,
  starter: `def create_payment(order_id: int, amount: int, idem_key: str | None):
    # TODO: проверьте идемпотентный ключ перед списанием
    return charge(order_id, amount)
`,
  check: (src): CheckResult => {
    const hasKey = /idem/i.test(src);
    const hasLookup = /(get|exists|setdefault|nx|set\(|redis|cache|select.*where)/i.test(src) && /idem/i.test(src);
    const hasEarlyReturn = /return.*(existing|previous|first|result|stored)/i.test(src) || (/if .*exists/i.test(src) && /return/.test(src));
    const tests = [
      { name: 'ключ идемпотентности используется', pass: hasKey },
      { name: 'ключ ищется в хранилище', pass: hasLookup, msg: 'проверьте Redis/БД: SETNX или SELECT по ключу' },
      { name: 'повтор возвращает прежний результат', pass: hasEarlyReturn, msg: 'ранний return до charge()' },
    ];
    return { ok: tests.every(t => t.pass), tests };
  },
};

/* ——— уроки с полным контентом ——— */

const lessonPyFunc: Lesson = {
  id: 'py-functions',
  title: 'Функции, области видимости и опасный eval',
  minutes: 16,
  blocks: [
    p('Функция — способ назвать последовательность действий и вызывать её по имени. В Python область видимости определяется правилом LEGB: Local → Enclosing → Global → Built-in.'),
    h('Области видимости'),
    code('python', `def outer():
    count = 0                      # enclosing
    def inner():
        nonlocal count             # меняем внешнюю переменную
        count += 1
    inner()
    return count                   # 1`),
    p('Если переменная не найдена ни в одной области — получаете NameError. Глобальный стейт между вызовами — частый источник багов и состояний, которыми легко манипулировать извне.'),
    h('Почему eval — это дыра'),
    callout('danger', 'Небезопасный eval', 'eval исполняет произвольный Python-код. Если выражение приходит от пользователя (калькулятор, фильтр, конфиг), он выполняет что угодно: чтение файлов, отправку запросов, удаление данных.'),
    code('python', `# так делать нельзя: пользователь вводит "__import__('os').system('rm -rf /')"
total = eval(user_input)`),
    p('Безопасная альтернатива — разбор выражения только из разрешённых токенов: числа, операторы + - * /, скобки. Или готовые решатели (ast.literal_eval для литералов, sympy для формул).'),
    quiz(
      'Какая запись безопаснее всего вычисляет выражение пользователя?',
      ['eval(user_input)', 'exec(user_input)', 'пошаговый разбор с whitelist операторов', 'user_input.__class__'],
      2,
      'Whitelist-разбор физически не позволяет выйти за рамки арифметики — это принцип «deny by default».'
    ),
    callout('sec', 'Зеркало безопасности', 'Небезопасный eval и десериализация — OWASP A03:2021 (Injection) и A08:2021. Злоумышленник подменяет «данные» на «код».'),
  ],
  task: taskEval,
};

const lessonSql: Lesson = {
  id: 'sql-join',
  title: 'SELECT, JOIN и SQL-инъекции',
  minutes: 18,
  blocks: [
    p('SQL — декларативный язык: вы описываете, что хотите получить, СУБД сама решает, как. Основа аналитики и почти всех backend-приложений.'),
    h('JOIN и транзакции'),
    code('sql', `SELECT u.email, o.id, o.total
FROM users u
JOIN orders o ON o.user_id = u.id
WHERE o.created_at > now() - interval '7 days'
ORDER BY o.total DESC;`),
    list([
      'INNER JOIN — только совпавшие строки; LEFT JOIN — все слева.',
      'Транзакция (BEGIN … COMMIT) даёт атомарность: либо все изменения, либо ни одного.',
      'Индекс ускоряет поиск, но замедляет запись — не индексируйте всё подряд.',
      'Нормализация (3НФ) убирает дубли; денормализация — осознанный компромисс на чтение.',
    ]),
    h('SQL-инъекция: как ломается'),
    callout('danger', 'Зеркало безопасности', 'Запрос, собранный строковой конкатенацией, превращает данные пользователя в SQL-код: \' OR 1=1 --, UNION SELECT, INSERT/DELETE. Это инъекция №1 в OWASP Top 10.'),
    code('python', `# уязвимо
q = f"SELECT * FROM users WHERE login = '{login}'"
# безопасно: параметры передаются отдельно, плейсхолдеры заменяет драйвер
q = "SELECT * FROM users WHERE login = %s"
cursor.execute(q, (login,))`),
    quiz(
      'Почему параметризованный запрос защищает от инъекции?',
      ['Потому что экранирует кавычки вручную', 'Потому что значения никогда не парсятся как SQL', 'Потому что запрос кэшируется', 'Потому что это быстрее'],
      1,
      'Плейсхолдер подставляет значение на уровне протокола СУБД после разбора запроса — структура запроса уже неизменна.'
    ),
  ],
  task: taskSqli,
};

const lessonAuth: Lesson = {
  id: 'auth-jwt',
  title: 'Аутентификация: сессии, JWT, OAuth2',
  minutes: 20,
  blocks: [
    p('Аутентификация отвечает на вопрос «кто вы», авторизация — «что вам можно». Путаница между ними — источник целого класса ошибок (IDOR, привилегии).'),
    h('Сессии и токены'),
    list([
      'Сессия на сервере: cookie с id → состояние в Redis/БД. Отзыв мгновенный, но нужен общий сторедж.',
      'JWT: подписанное состояние в самом токене. Не хранит секретов (payload читаем), живёт до истечения — компенсируется коротким access + refresh с ротацией.',
      'OAuth2 — авторизация доступа третьим лиц; OIDC — идентификация поверх OAuth2.',
      'RBAC: роли и права; на каждом запросе — проверка владения объектом, а не только «авторизован ли».',
    ]),
    code('python', `# базовая проверка владения объектом (защита от IDOR)
def get_note(note_id: int, user: User):
    note = db.get(Note, note_id)
    if note is None or note.user_id != user.id:
        raise HTTPException(404)   # не раскрываем, что id существует
    return note`),
    h('Типичные атаки'),
    callout('danger', 'Зеркало безопасности', 'Брутфорс (rate limit + lockout), подмена токена (валидация подписи, alg=none!), session fixation (новый id после логина), перебор id — IDOR.'),
    quiz(
      'Что вернёт эндпоинт при IDOR-проверке «чужой» заметки?',
      ['403 Forbidden, чтобы пользователь понял', '404 Not Found, чтобы не подтвердить существование id', '200 с пустым телом', '500 Internal Server Error'],
      1,
      '403 сообщает, что ресурс существует и у вас нет прав — это разведка для перебора. 404 не даёт оракула.'
    ),
  ],
  task: taskIdor,
};

const lessonPw: Lesson = {
  id: 'crypto-pw',
  title: 'Пароли, хэши и 2FA',
  minutes: 15,
  blocks: [
    p('Пароль — то, что пользователь помнит, и то, что атакующий первым делом перебирает. Хранить его надо так, чтобы утечка БД не означала утечку паролей.'),
    h('Почему не md5/sha1'),
    list([
      'Однофункциональные хэши считаются миллиарды раз в секунду (GPU/ASIC).',
      'Соль (salt) защищает от радужных таблиц и одинаковых хэшей.',
      'Медленные KDF: Argon2id (рекомендация), bcrypt, scrypt, PBKDF2.',
      'Дополнительный фактор: TOTP-приложение, WebAuthn/passkey — против фишинга и credential stuffing.',
    ]),
    code('python', `from argon2 import PasswordHasher
ph = PasswordHasher(time_cost=3, memory_cost=65536, parallelism=4)

stored = ph.hash("correct horse battery staple")   # соль внутри хэша
ph.verify(stored, "correct horse battery staple")  # True / VerifyMismatchError`),
    callout('sec', 'Зеркало безопасности', 'Утечка таблицы паролей без соли = мгновенный перебор. Брутфорс API = нужен rate limit по IP и логину, капча, уведомления о входе.'),
    quiz(
      'Какой алгоритм сегодня рекомендуют для паролей?',
      ['MD5', 'SHA-256 без соли', 'Argon2id / bcrypt', 'ROT13'],
      2,
      'Argon2id — победитель Password Hashing Competition; bcrypt — валидная альтернатива с большим стажем.'
    ),
  ],
  task: taskHash,
};

const lessonHttp: Lesson = {
  id: 'http-security',
  title: 'HTTP: методы, статусы, cookie и CORS',
  minutes: 17,
  blocks: [
    p('HTTP — протокол обмена запросами/ответами без состояния. Понимание заголовков нужно и для разработки API, и для безопасности.'),
    h('Методы и статусы'),
    list([
      'GET — чтение (idempotent), POST — создание, PUT/PATCH — изменение, DELETE — удаление.',
      '2xx ок, 3xx редиректы, 4xx ошибка клиента (401 нет аутентификации, 403 нет прав, 404 нет ресурса), 5xx ошибка сервера.',
      'Cookie: Secure, HttpOnly (нет доступа из JS → защита от кража токена), SameSite=Lax/Strict (защита от CSRF).',
      'CORS: Origin + Access-Control-Allow-Origin; credentials требуют явного списка доменов, никогда *.',
    ]),
    h('Заголовки безопасности'),
    code('http', `Content-Security-Policy: default-src 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=63072000; includeSubDomains
Referrer-Policy: no-referrer`),
    callout('sec', 'Зеркало безопасности', 'Перехват трафика, CSRF через cookie, ошибка CORS с credentials — всё это живёт в заголовках. Проверяйте их в заданиях на «починить».'),
    quiz(
      'Зачем нужен флаг HttpOnly у cookie?',
      ['Чтобы cookie не отправлялись по HTTP', 'Чтобы JavaScript не мог прочитать токен', 'Чтобы cookie не удалялись', 'Для шифрования cookie'],
      1,
      'HttpOnly скрывает cookie от document.cookie — XSS не крадёт сессию (но CSRF всё ещё возможен, от него SameSite).'
    ),
  ],
};

const lessonXss: Lesson = {
  id: 'web-xss',
  title: 'XSS: чужой скрипт в вашем DOM',
  minutes: 16,
  blocks: [
    p('Cross-Site Scripting — внедрение исполняемого кода в страницу, которую открывает жертва. Класс OWASP A03:2021.'),
    h('Виды XSS'),
    list([
      'Stored — вредоносный скрипт сохранён (комментарий, профиль) и выполняется у всех.',
      'Reflected — в URL/форме, возвращается в ответе сервера.',
      'DOM-based — источник и сток в клиентском JS (innerHTML, location.hash).',
    ]),
    code('javascript', `// опасно: пользовательский текст = разметка
el.innerHTML = comment.text;

// безопасно: только текст
el.textContent = comment.text;

// если нужна разметка — sanitization (DOMPurify) с whitelist тегов`),
    callout('danger', 'Зеркало безопасности', 'XSS обходит SameSite и HttpOnly напрямую: скрипт работает под видом сайта — крадёт данные, меняет UI, выполняет действия от имени жертвы.'),
    quiz(
      'Какой способ вывода пользовательского текста безопасен по умолчанию?',
      ['innerHTML', 'textContent', 'document.write', 'insertAdjacentHTML'],
      1,
      'textContent не интерпретирует разметку — это «deny by default» для DOM.'
    ),
  ],
  task: taskXss,
};

const lessonAsync: Lesson = {
  id: 'async-idem',
  title: 'Очереди, идемпотентность и replay',
  minutes: 18,
  blocks: [
    p('В распределённой системе доставка «хотя бы раз» (at-least-once) означает дубли. Идемпотентность — свойство повтора не менять результат.'),
    h('Почему дубли неизбежны'),
    list([
      'Сеть не гарантирует доставку: таймаут → ретрай → два списания.',
      'Kafka/RabbitMQ могут переиграть сообщение после падения консьюмера.',
      'Клиент (двойной клик, сеть) не знает, дошёл ли первый запрос.',
    ]),
    code('python', `def pay(order_id, amount, idem_key):
    # атомарная установка ключа: кто первый — тот и списывает
    if not redis.set(f"idem:{idem_key}", "1", nx=True, ex=86400):
        return get_stored_result(idem_key)      # повтор — прежний результат
    result = charge(order_id, amount)
    store_result(idem_key, result)
    return result`),
    callout('sec', 'Зеркало безопасности', 'Replay-атака — повтор перехваченного запроса (с подписью или без). Защита: nonce/timestamp, окно валидности, идемпотентность на приёмнике.'),
    quiz(
      'Что делает Redis SET NX в приведённом коде?',
      ['Удаляет ключ', 'Ставит ключ, только если его нет — атомарная «занятость»', 'Увеличивает счётчик', 'Шифрует значение'],
      1,
      'NX = eXist-if-not-Exists: два параллельных запроса не смогут оба выиграть — ровно одно списание.'
    ),
  ],
  task: taskRace,
};

/* ——— модули Backend-трека ——— */
function m(
  id: string, level: number, title: string, topics: string[], mirror: string, lab: string,
  lessons: Lesson[]
): Module {
  return { id, level, track: 'backend', title, topics, mirror, lab, lessons };
}

export const backendModules: Module[] = [
  m('comp-net', 0, 'Компьютер и сеть', ['Файлы', 'Процессы', 'Терминал', 'IP и DNS', 'Браузер', 'Как работает сайт'],
    'Фишинг, менеджер паролей, 2FA', 'Песочница: первый терминал',
    [stubLesson('comp-1', 'Файлы, процессы и терминал', 'безопасная работа с паролями и почтой, гигиена аккаунтов'),
     stubLesson('comp-2', 'IP, DNS и путь запроса', 'как атакующий подменяет DNS/перехватывает трафик (MITM)')]),
  m('python', 1, 'Python', ['Типы', 'Функции', 'ООП', 'Исключения', 'Модули', 'Виртуальные окружения'],
    'Небезопасный eval, опасные зависимости', 'Code Sandbox: pytest-стенд',
    [lessonPyFunc,
     stubLesson('py-oop', 'ООП и исключения', 'переполнение через неожиданные типы, unsafe deserialization'),
     stubLesson('py-deps', 'Модули и venv', 'supply chain: вредоносная зависимость, typosquatting')]),
  m('git-bash', 1, 'Git и командная строка', ['Ветки', 'Merge и PR', 'Bash', 'Права доступа'],
    'Секреты в репозитории', 'Code Sandbox: merge-конфликт',
    [stubLesson('git-1', 'Ветки, merge, pull request', 'утечка токенов в истории git; .gitignore и secret scanning'),
     stubLesson('git-2', 'Bash и права Linux', 'chmod 777, права на ключи, уязвимые скрипты')]),
  m('http', 1, 'HTTP и веб', ['Методы', 'Статусы', 'Заголовки', 'Cookie и сессии', 'CORS'],
    'Перехват трафика, заголовки безопасности', 'Vulnerable Target: заголовки и CORS',
    [lessonHttp]),
  m('sql', 1, 'SQL и БД', ['SELECT/JOIN', 'Транзакции', 'Индексы', 'Нормализация', 'PostgreSQL'],
    'SQL-инъекции', 'Vulnerable Target: поиск с инъекцией',
    [lessonSql,
     stubLesson('sql-2', 'Индексы и план запросов', 'DoS через тяжёлые запросы без индексов и лимитов')]),
  m('webfw', 2, 'Web-фреймворк (FastAPI)', ['Маршрутизация', 'Валидация', 'ORM', 'Миграции'],
    'Mass assignment, IDOR', 'Dev Environment: REST API магазина',
    [stubLesson('fw-1', 'Маршруты и валидация Pydantic', 'mass assignment: лишние поля в модели'),
     stubLesson('fw-2', 'ORM и миграции', 'IDOR и небезопасные выборки по id без проверки владельца')]),
  m('authn', 2, 'Аутентификация', ['Хэши паролей', 'Сессии', 'JWT', 'OAuth2/OIDC', 'RBAC'],
    'Брутфорс, подмена токенов, session fixation', 'Vulnerable Target: ломаем и чиним JWT',
    [lessonAuth, lessonPw]),
  m('testing', 2, 'Тестирование', ['Unit', 'Интеграционные', 'Mock', 'Покрытие', 'Property-based'],
    'Тесты безопасности, fuzzing', 'Code Sandbox: coverage-гейт',
    [stubLesson('test-1', 'Unit- и интеграционные тесты', 'регресс безопасности: тест на отсутствие инъекции в CI')]),
  m('docker', 2, 'Docker и Linux-сервер', ['Образы', 'Compose', 'Сети', 'Volumes', 'nginx', 'systemd'],
    'Побег из контейнера, права root', 'Network Range: hardening контейнера',
    [stubLesson('dock-1', 'Образы и compose', 'привилегированные контейнеры, secrets в образе'),
     stubLesson('dock-2', 'nginx и systemd', 'TLS-конфигурация, права на сервисный аккаунт')]),
  m('queues', 3, 'Асинхронность и очереди', ['asyncio', 'Celery', 'RabbitMQ/Kafka', 'Идемпотентность'],
    'Гонки данных, replay-атаки', 'SOC Simulator: дедупликация событий',
    [lessonAsync]),
  m('cache', 3, 'Кэш и хранилища', ['Redis', 'S3', 'Поиск', 'Репликация', 'Шардирование'],
    'Утечки кэша, открытые бакеты', 'Vulnerable Target: S3-бакет',
    [stubLesson('cache-1', 'Redis как кэш и брокер', 'доступный Redis без auth, утечка сессий из кэша'),
     stubLesson('cache-2', 'S3 и объектные хранилища', 'открытые бакеты, политики доступа')]),
  m('arch', 3, 'Архитектура', ['Монолит и микросервисы', 'API Gateway', 'gRPC', 'Event sourcing'],
    'SSRF, небезопасные межсервисные вызовы', 'Network Range: 3 сервиса за gateway',
    [stubLesson('arch-1', 'Границы сервисов и API Gateway', 'SSRF через внутренний endpoint, mTLS между сервисами')]),
  m('cicd', 3, 'CI/CD и IaC', ['GitHub Actions', 'Terraform', 'Ansible', 'Артефакты'],
    'Компрометация пайплайна, supply chain', 'Lab: review подозрительного workflow',
    [stubLesson('ci-1', 'Пайплайны и артефакты', 'приватный ключ в secrets, workflow_dispatch от посторонних')]),
  m('perf', 4, 'Высокие нагрузки', ['Профилирование', 'Нагрузочное тестирование', 'SLO', 'Отказоустойчивость'],
    'DoS, rate limiting, алгоритмические атаки', 'Lab: нагрузочный тест + защита',
    [stubLesson('perf-1', 'Профилирование и SLO', 'rate limiting, квоты, защита от перебора')]),
  m('k8s', 4, 'Kubernetes и облако', ['Pod', 'Service', 'Ingress', 'Helm', 'IAM', 'Секреты'],
    'RBAC-ошибки, открытый API-сервер', 'Network Range: misconfigured cluster',
    [stubLesson('k8s-1', 'Работа с Pod и Service', 'privileged pod, secret в env, открытый kubelet'),
     stubLesson('k8s-2', 'IAM и секреты в облаке', 'over-privileged роли, утечка ключей в логах')]),
  m('observability', 4, 'Наблюдаемость', ['Логи', 'Метрики', 'Трейсы', 'Prometheus', 'Grafana', 'OpenTelemetry'],
    'Логирование секретов, обнаружение аномалий', 'SOC Simulator: дашборд и алерты',
    [stubLesson('obs-1', 'Логи, метрики, трейсы', 'PII/секреты в логах; детект аномалий')]),
  m('design', 5, 'Проектирование систем', ['Компромиссы CAP', 'Миграции без простоя', 'Дизайн-ревью'],
    'Threat modeling на этапе дизайна', 'Экзамен: дизайн-ревью у защиты',
    [stubLesson('des-1', 'CAP, эволюция схемы', 'threat modeling: STRIDE до написания кода')]),
  m('lead', 5, 'Руководство', ['Код-ревью', 'Наставничество', 'Технический долг', 'Найм'],
    'Культура безопасной разработки', 'Экзамен: ревью чужого PR',
    [stubLesson('lead-1', 'Код-ревью и наставничество', 'ревью security-чек-листов, SDL')]),
];

/* ——— модули Security-трека ——— */
function s(id: string, level: number, title: string, topics: string[], mirror: string, lab: string, lessons: Lesson[]): Module {
  return { id, level, track: 'security', title, topics, mirror, lab, lessons };
}

export const securityModules: Module[] = [
  s('hygiene', 0, 'Цифровая гигиена', ['Пароли', '2FA', 'Фишинг', 'Обновления', 'Приватность'],
    'Первый рубеж защиты аккаунта', 'Лаборатория: разбор фишинга',
    [stubLesson('hyg-1', 'Пароли, 2FA, менеджер паролей', 'фишинг и credential stuffing на собственных аккаунтах')]),
  s('sec-basics', 1, 'Основы ИБ', ['Триада CIA', 'Модель угроз', 'Хэши и шифрование', 'TLS', 'Wireshark'],
    'Неверно понятая триада = дыры в дизайне', 'Lab: перехват и TLS',
    [stubLesson('sec-1', 'CIA и модель угроз', 'нарушение конфиденциальности/целостности/доступности на примерах')]),
  s('osint-base', 1, 'OSINT-основы', ['Открытые источники', 'Этика и закон', 'Поисковые операторы', 'Wayback', 'Метаданные'],
    'Разведка до атаки; уважение приватности', 'OSINT-кейс: цифровая тень',
    [stubLesson('osint-1', 'Поиск, операторы, Wayback', 'социальная инженерия на основе открытых данных')]),
  s('websec', 2, 'Web Security', ['OWASP Top 10', 'Инъекции', 'XSS', 'CSRF', 'IDOR', 'SSRF', 'XXE', 'Burp Suite'],
    'Найти и починить на собственном стенде', 'Vulnerable Target: OWASP-галерея',
    [lessonXss,
     stubLesson('ws-2', 'CSRF, SSRF, XXE', 'межсайтовые запросы, выход на внутреннюю сеть, парсинг XML')]),
  s('defensive', 2, 'Defensive', ['Логи', 'Firewall', 'Hardening Linux', 'IDS', 'Управление уязвимостями'],
    'Сигнал вместо шума; baseline систем', 'SOC Simulator: первый инцидент',
    [stubLesson('def-1', 'Логи и hardening', 'отсутствие логов = слепота при расследовании')]),
  s('osint-practice', 2, 'OSINT-практика', ['Люди и организации', 'Домены и инфраструктура', 'WHOIS/DNS', 'Shodan/Censys', 'Геолокация'],
    'Внешняя поверхность атаки целиком из публичных данных', 'OSINT-кейс: карта поверхности',
    [stubLesson('osint-2', 'Домены, инфраструктура, снимки', 'поиск утечек и фишинговых доменов компании')]),
  s('offensive', 3, 'Offensive (Red Team)', ['Разведка', 'Сканирование', 'Эксплуатация', 'Привилегии', 'AD-лаборатории', 'Отчёты'],
    'Только учебные мишени платформы', 'Network Range: 5 машин, отчёт',
    [stubLesson('off-1', 'От разведки до отчёта', 'все этапы — в изолированном контуре, egress запрещён')]),
  s('soc', 3, 'Blue Team и SOC', ['SIEM', 'Sigma-правила', 'MITRE ATT&CK', 'Реагирование', 'Плейбуки'],
    'Детект и реагирование на атаки', 'SOC Simulator: расследование',
    [stubLesson('soc-1', 'SIEM и правила детектирования', 'ложные срабатывания, корреляция событий')]),
  s('appsec', 3, 'AppSec', ['SAST/DAST/SCA', 'Код-ревью', 'SDL', 'DevSecOps'],
    'Безопасность как часть пайплайна', 'Lab: Semgrep-правила в CI',
    [stubLesson('appsec-1', 'SAST, DAST, SCA в пайплайне', 'гейт по критическим CVE в CI')]),
  s('osint-analytics', 3, 'OSINT-аналитика', ['Графы связей', 'Корреляция', 'Достоверность', 'Отчёт по стандарту'],
    'Атрибуция и проверка источников', 'OSINT-кейс: граф связей',
    [stubLesson('osint-3', 'Графы и корреляция', 'ошибочные выводы из одного источника — как их избегать')]),
  s('cloudsec', 4, 'Cloud и Kubernetes Security', ['IAM-ошибки', 'CSPM', 'Container escape', 'Supply chain', 'Zero Trust'],
    'Найденные в k8s-модуле ошибки — здесь атакуются', 'Network Range: escape-кейс',
    [stubLesson('cs-1', 'CSPM и escape контейнера', 'container escape, overprivileged IAM')]),
  s('rev-forensics', 4, 'Reverse и Forensics', ['Ассемблер', 'Анализ вредоносного кода', 'Форензика дисков и памяти', 'pcap'],
    'Образцы только в изолированных VM без сети', 'Forensics Pack: образ + дамп',
    [stubLesson('rf-1', 'Анализ и форензика', 'работа с вредоносным кодом: изоляция обязательна')]),
  s('cti', 4, 'Threat Intelligence', ['Индикаторы', 'Атрибуция', 'STIX/TAXII', 'OSINT для CTI'],
    'Индикаторы из OSINT → правила в SIEM', 'Lab: IOC-пакет → Sigma',
    [stubLesson('cti-1', 'Сбор и обмен индикаторами', 'отравление индикаторами, ложная атрибуция')]),
  s('crypto-practice', 4, 'Криптография в практике', ['Протоколы', 'Ошибки реализаций', 'PKI', 'Управление ключами'],
    'Неверная реализация сильного алгоритма = слабая система', 'Lab: разбор IV/replay',
    [stubLesson('cr-1', 'PKI и управление ключами', 'недоверенные сертификаты, повторное использование nonce')]),
  s('sec-lead', 5, 'Руководство ИБ', ['Риски', 'ISO 27001', 'Комплаенс', 'Bug Bounty', 'Ответственное раскрытие'],
    'Культура и процессы важнее инструментов', 'Экзамен: аудит-ревью',
    [stubLesson('sl-1', 'Риски, комплаенс, bug bounty', 'ответственное раскрытие уязвимостей самой платформы')]),
];

export const allModules = [...backendModules, ...securityModules];

export function getModule(id: string): Module | undefined {
  return allModules.find(x => x.id === id);
}
export function getLesson(moduleId: string, lessonId: string): { mod: Module; lesson: Lesson } | undefined {
  const mod = getModule(moduleId);
  const lesson = mod?.lessons.find(l => l.id === lessonId);
  return mod && lesson ? { mod, lesson } : undefined;
}

/* навыки для графа (тема → % мастерства) */
export type Skill = { id: string; name: string; level: number; track: 'backend' | 'security' };
export const skills: Skill[] = [
  ...backendModules.map(x => ({ id: x.id, name: x.title, level: x.level, track: 'backend' as const })),
  ...securityModules.map(x => ({ id: x.id, name: x.title, level: x.level, track: 'security' as const })),
];

/* стартовые значения мастерства демонстрационного студента */
export const initialMastery: Record<string, number> = {
  'comp-net': 92, 'python': 84, 'git-bash': 80, 'http': 76, 'sql': 68,
  'webfw': 45, 'authn': 30, 'testing': 12, 'docker': 0,
  'hygiene': 96, 'sec-basics': 74, 'osint-base': 55, 'websec': 22, 'defensive': 8,
};
