/* Справочные данные: API, архитектура, безопасность, дорожная карта, операции */

export const apiGroups = [
  { group: 'Auth', methods: [
    { m: 'POST', p: '/auth/login', note: 'Короткий access 10 мин, refresh с ротацией' },
    { m: 'POST', p: '/auth/refresh', note: 'Ротация refresh-токена, отзыв при использовании повторно' },
    { m: 'POST', p: '/auth/webauthn', note: 'Passkeys для студентов, TOTP/WebAuthn обязательны менторам' },
  ]},
  { group: 'Content', methods: [
    { m: 'GET', p: '/tracks', note: 'Кэширование, ETag, версионирование контента' },
    { m: 'GET', p: '/modules/{id}', note: 'Студент привязан к версии контента' },
    { m: 'GET', p: '/lessons/{id}', note: 'Блоки, задачи, подсказки' },
  ]},
  { group: 'Progress', methods: [
    { m: 'POST', p: '/tasks/{id}/attempts', note: 'Идемпотентные ключи для повторных отправок' },
    { m: 'GET', p: '/me/mastery', note: 'Шкала 0–100% по темам, интервальное повторение' },
  ]},
  { group: 'Labs', methods: [
    { m: 'POST', p: '/labs', note: 'Квоты на пользователя, оркестратор, токен одного сеанса' },
    { m: 'GET', p: '/labs/{id}', note: 'Статус, таймер, снимок состояния' },
    { m: 'DELETE', p: '/labs/{id}', note: 'Снимок → полное уничтожение среды' },
    { m: 'WS', p: '/labs/{id}/terminal', note: 'Браузерный терминал по одноразовому токену' },
  ]},
  { group: 'CTF', methods: [
    { m: 'GET', p: '/events', note: 'Архив прошлых соревнований как тренировочные лаборатории' },
    { m: 'POST', p: '/challenges/{id}/submit', note: 'Защита от перебора флагов (rate limit + backoff)' },
    { m: 'WS', p: '/scoreboard', note: 'Очки в Redis, фиксация в PostgreSQL' },
  ]},
  { group: 'Reviews', methods: [
    { m: 'GET', p: '/queue', note: 'Права по ролям, журнал решений' },
    { m: 'POST', p: '/reviews/{id}', note: 'Рецензия экзамена — минимум два человека' },
  ]},
  { group: 'Portfolio', methods: [
    { m: 'GET', p: '/u/{handle}', note: 'Публичные данные без персональных полей' },
    { m: 'POST', p: '/certificates/verify', note: 'Проверка по QR и публичной странице' },
  ]},
];

export const stack = [
  { layer: 'Клиент', tech: 'React, Next.js, TypeScript, Monaco Editor, xterm.js, WebSocket, PWA' },
  { layer: 'Основной API', tech: 'Python 3.12, FastAPI, SQLAlchemy, Alembic, Pydantic, Celery' },
  { layer: 'Лабораторный контур', tech: 'Go, Kubernetes, Firecracker, KVM, WireGuard, Docker/containerd, Terraform' },
  { layer: 'Данные', tech: 'PostgreSQL 16, Redis, Kafka, ClickHouse, OpenSearch, S3-совместимое хранилище' },
  { layer: 'Автопроверка', tech: 'Изолированные раннеры, pytest, Semgrep, Trivy, собственные детекторы состояния' },
  { layer: 'Безопасность', tech: 'Vault, cert-manager, OPA/Gatekeeper, Falco, Wazuh' },
  { layer: 'Наблюдаемость', tech: 'OpenTelemetry, Prometheus, Grafana, Loki, Tempo' },
  { layer: 'Поставка', tech: 'GitHub Actions, Argo CD, Helm, подписанные образы (Cosign)' },
];

export const dataModel = [
  { g: 'Пользователи', e: 'users, profiles, roles, sessions, devices, consents', r: 'Согласия версионируются; профиль отделён от учётных данных' },
  { g: 'Контент', e: 'tracks, levels, modules, lessons, tasks, hints, tags, content_versions', r: 'Контент неизменяем по версиям; студент привязан к версии' },
  { g: 'Прогресс', e: 'enrollments, lesson_progress, task_attempts, mastery_scores, reviews_schedule', r: 'Попытка хранит код, результат, время, версию задания' },
  { g: 'Лаборатории', e: 'lab_templates, lab_instances, lab_networks, flags, lab_events', r: 'Экземпляр живёт ограниченное время; флаг уникален на экземпляр' },
  { g: 'Проверка', e: 'submissions, rubrics, review_assignments, review_comments, plagiarism_reports', r: 'Рецензия минимум двух человек для экзаменов' },
  { g: 'Соревнования', e: 'ctf_events, challenges, teams, solves, scoreboards', r: 'Подсчёт очков в Redis, фиксация в PostgreSQL' },
  { g: 'Геймификация', e: 'xp_ledger, badges, streaks, leagues, achievements', r: 'Журнал начислений только на добавление' },
  { g: 'Портфолио', e: 'projects, artifacts, reports, certificates, verifications', r: 'Публичная ссылка с контролем видимости' },
  { g: 'Сообщество', e: 'threads, posts, reactions, reports_abuse, mentor_sessions', r: 'Модерация с очередью жалоб' },
  { g: 'Платформа', e: 'audit_log, notifications, payments, subscriptions, feature_flags', r: 'audit_log неизменяем и подписывается хэш-цепочкой' },
];

export const securityAreas = [
  { a: 'Изоляция лабораторий', r: 'Отдельный кластер и VLAN; ни одного маршрута в production; egress запрещён по умолчанию; microVM (Firecracker) для атакующих заданий; seccomp, AppArmor, запрет privileged' },
  { a: 'Идентификация', r: 'Argon2id, обязательная 2FA для менторов и админов, passkeys студентам, детект аномальных входов' },
  { a: 'Авторизация', r: 'RBAC + проверка владения объектом на каждом запросе; deny by default; тесты на IDOR в CI' },
  { a: 'Данные', r: 'TLS 1.3, AES-256 для БД и бэкапов, ключи в KMS/Vault, ротация ≤ 90 дней, раздельное хранение ПДн' },
  { a: 'Приложение', r: 'Валидация по схеме, параметризованные запросы, CSP, строгие cookie, rate limit по пользователю/IP/методу' },
  { a: 'Цепочка поставки', r: 'Подписанные образы, SBOM, сканирование зависимостей и образов в CI, запрет сборки с критическими CVE' },
  { a: 'Мониторинг', r: 'Неизменяемый журнал аудита, SIEM, алерты на выход лаборатории за границу, ночные автотесты изоляции' },
  { a: 'Злоупотребления', r: 'Анти-абьюз: лимиты на сканирование, блок исходящих, баны за атаки на инфраструктуру' },
  { a: 'Bug Bounty', r: 'Публичная программа ответственного раскрытия, срок ответа ≤ 72 ч' },
];

export const roadmap = [
  { ph: 'Фаза 1', months: 'мес 0–4', title: 'Ядро обучения', items: ['Монолит FastAPI + учёт и прогресс', 'Редактор контента и 120 уроков', 'Code Sandbox: первые 50 заданий', 'Входной тест и дашборд'], gate: 'Ворота: автопроверка ≥ 90% на пилоте, NPS-пилот' },
  { ph: 'Фаза 2', months: 'мес 4–9', title: 'Лаборатории и уровни 0–2', items: ['Оркестратор и уязвимые мишени', 'Dev Environment (облачная IDE)', 'Уровни 0–2 полностью', 'Менторская очередь и рецензии'], gate: 'Ворота: внешний аудит изоляции → разблокировка сетевых полигонов' },
  { ph: 'Фаза 3', months: 'мес 9–15', title: 'Соревнования и сообщество', items: ['CTF-арена и архив турниров', 'Портфолио и сертификаты с QR', 'OSINT-кейсы и SOC-симулятор', 'Платежи и подписки'], gate: 'Ворота: 40% когорты дошли до уровня 1' },
  { ph: 'Фаза 4', months: 'мес 15–21', title: 'Уровни 3–4', items: ['Network Range (KVM, AD)', 'Offensive/Blue-треки целиком', 'CI/CD-модули и AppSec', 'Прокторинг экзаменов'], gate: 'Ворота: red-team учения на собственной платформе' },
  { ph: 'Фаза 5', months: 'мес 21+', title: 'Senior и исследования', items: ['Уровень 5, наставничество', 'Программа исследований', 'Локализация EN/RU → другие языки', 'Партнёрская сеть менторов'], gate: 'Ворота: первый открытый вклад студентов (CVE/доклады)' },
];

export const team = [
  { role: 'Владелец продукта', n: 1, task: 'Приоритеты, метрики, общение со студентами' },
  { role: 'Backend-разработчики', n: 3, task: 'Основной API, прогресс, CTF, платежи' },
  { role: 'Инженеры лабораторий (SRE/DevOps)', n: 2, task: 'Оркестратор, изоляция, сети, ресурсы' },
  { role: 'Инженер безопасности', n: '1–2', task: 'Безопасность платформы, анти-абьюз, пентесты' },
  { role: 'Frontend-разработчики', n: 2, task: 'Веб-приложение, терминал, IDE, PWA' },
  { role: 'Дизайнер UX/UI', n: 1, task: 'Интерфейс, обучающие сценарии, доступность' },
  { role: 'Методисты и авторы', n: '4–5', task: 'Курсы, задания, лаборатории' },
  { role: 'Менторы', n: '6–10 (частичная занятость)', task: 'Проверка работ, консультации' },
  { role: 'QA-инженер', n: '1–2', task: 'Автотесты, регресс заданий' },
  { role: 'Юрист (консультант)', n: 1, task: 'Право, согласия, кодекс поведения' },
];

export const risks = [
  { r: 'Побег из лаборатории или взлом платформы', m: 'MicroVM, отдельная сеть, пентесты, Bug Bounty, ворота после фазы 2' },
  { r: 'Использование платформы для реальных атак', m: 'Запрет egress, лимиты, журналы, блокировки, кодекс поведения' },
  { r: 'Высокая стоимость лабораторий', m: 'Квоты, автоостановка, пулы прогретых сред, дешёвые вычисления для фона' },
  { r: 'Нехватка качественного контента и менторов', m: 'Шаблоны заданий, ИИ-ассистент первой проверки, программа партнёров-практиков' },
  { r: 'Высокий отсев студентов', m: 'Короткие победы в первой неделе, адаптивные планы, ментор в первые 30 дней' },
  { r: 'Списывание и утечка решений', m: 'Уникальные параметры стендов, детектор плагиата, экзамены с прокторингом' },
  { r: 'Юридические изменения', m: 'Регулярный юридический пересмотр контента, модульные согласия' },
];

export const nfr = [
  { p: 'Нагрузка', v: '50 000 зарегистрированных, 5 000 одновременных онлайн, 2 000 активных лабораторий' },
  { p: 'Скорость', v: 'p95 API ≤ 300 мс, страница урока ≤ 2 с на 4G, запуск песочницы ≤ 3 с' },
  { p: 'Доступность', v: '99,9% для обучения, 99,5% для лабораторий; окна ≤ 2 ч в месяц' },
  { p: 'Масштабирование', v: 'Stateless API, автоскейлинг воркеров лабораторий, шардирование по студентам' },
  { p: 'Совместимость', v: 'Последние 2 версии Chrome, Firefox, Safari, Edge; мобильная версия для теории и тестов' },
  { p: 'Доступность интерфейса', v: 'WCAG 2.2 AA, клавиатура, тёмная тема, субтитры, размер шрифта' },
  { p: 'Языки', v: 'Русский и английский с первого релиза; структура для добавления других' },
  { p: 'Качество кода', v: 'Покрытие ≥ 80% ядра, статический анализ в CI, обязательный код-ревью' },
  { p: 'Развёртывание', v: 'IaC, blue-green, откат ≤ 10 мин, окружения dev/stage/prod' },
  { p: 'Наблюдаемость', v: 'Метрики, логи, трейсы, SLO-дашборды, дежурства и runbook на алерт' },
  { p: 'Бэкапы', v: 'Ежедневный полный + непрерывный WAL, ежемесячная проверка восстановления' },
];

export const productMetrics = [
  { m: 'Активация', v: '≥ 60% завершают первый урок в день регистрации' },
  { m: 'Удержание', v: 'D7 ≥ 35%, D30 ≥ 20%' },
  { m: 'Завершение уровня', v: 'Уровень 1 ≥ 40%, уровень 2 ≥ 25%' },
  { m: 'Первая лаборатория', v: '≤ 3 дня от регистрации' },
  { m: 'Без подсказок 3 уровня', v: '≥ 70% заданий' },
  { m: 'Оффер/повышение', v: '≥ 50% опрошенных в течение 6 мес после уровня 3' },
  { m: 'NPS', v: '≥ 50, жалобы на автопроверку ≤ 3%' },
];

export const labTypes = [
  { id: 'sandbox', ic: '⌨️', name: 'Code Sandbox', levels: '0–2', desc: 'Редактор в браузере + изолированный контейнер: CPU 0,5 ядра, RAM 256 МБ, 10 с, без сети.', quota: 2000, boot: '≤ 30 с' },
  { id: 'dev', ic: '🛠', name: 'Dev Environment', levels: '2+', desc: 'Облачная IDE с терминалом, Docker и своей БД. Живёт 4 часа, диск сохраняется.', quota: 400, boot: '≤ 60 с' },
  { id: 'target', ic: '🎯', name: 'Vulnerable Target', levels: '2+', desc: 'Уязвимое приложение, поднятое под студента. Сеть — только до его мишени.', quota: 300, boot: '≤ 30 с' },
  { id: 'range', ic: '🌐', name: 'Network Range', levels: '3+', desc: '3–10 машин (Linux, Windows, AD, роутер) на KVM; доступ через браузерный терминал или WireGuard.', quota: 60, boot: '≤ 90 с' },
  { id: 'soc', ic: '📡', name: 'SOC Simulator', levels: '2+', desc: 'SIEM с потоком синтетических логов и инцидентом: найти, классифицировать, отчёт.', quota: 200, boot: '≤ 20 с' },
  { id: 'osint', ic: '🕵️', name: 'OSINT-кейсы', levels: '1+', desc: 'Закрытая мини-сеть вымышленных организаций, сайтов, соцсетей и утечек.', quota: 250, boot: '≤ 15 с' },
  { id: 'forensics', ic: '🧰', name: 'Forensics Pack', levels: '3+', desc: 'Образы дисков, дампы памяти и pcap для анализа в изолированной среде.', quota: 150, boot: '≤ 30 с' },
  { id: 'ctf', ic: '🚩', name: 'CTF-арена', levels: '1+', desc: 'Отдельный контур соревнований: изолированные мишени на каждую команду.', quota: 120, boot: '≤ 30 с' },
];

/* ——— операционные данные демо ——— */
export const adminUsers = [
  { name: 'Илья Соколов', handle: '@ilya', role: 'Студент', level: 2, status: 'активен', joined: '2026-09-14' },
  { name: 'Мария Ковалёва', handle: '@mkoval', role: 'Ментор', level: 5, status: 'активен', joined: '2026-03-02' },
  { name: 'Devon Reed', handle: '@dreed', role: 'Студент', level: 1, status: 'заморожен', joined: '2026-11-30' },
  { name: 'Аня Петрова', handle: '@anyap', role: 'Студент', level: 3, status: 'активен', joined: '2026-01-19' },
  { name: 'Кирилл Власов', handle: '@vlas', role: 'Автор', level: 4, status: 'активен', joined: '2025-12-05' },
  { name: 'test_user_77', handle: '@test77', role: 'Студент', level: 0, status: 'заблокирован', joined: '2026-12-01' },
];

export const featureFlags = [
  { key: 'ctf.attack_defense', desc: 'Формат Attack-Defense на арене', on: false },
  { key: 'labs.network_ranges', desc: 'Сетевые полигоны (после ворот фазы 2)', on: false },
  { key: 'ai.first_pass_review', desc: 'ИИ-предварительная проверка отчётов', on: true },
  { key: 'payments.subscriptions', desc: 'Подписки и платные уровни', on: false },
  { key: 'portfolio.public', desc: 'Публичные профили студентов', on: true },
  { key: 'webauthn.students', desc: 'Passkeys для студентов', on: true },
];

export const auditSeed = [
  { ts: '2026-12-12 09:41:02', actor: '@ilya', action: 'lab.start', obj: 'lab_8f3a (Vulnerable Target)', ip: '10.44.2.19' },
  { ts: '2026-12-12 09:40:11', actor: '@mkoval', action: 'review.submit', obj: 'rev_2211 (экзамен ур. 2)', ip: '10.44.1.7' },
  { ts: '2026-12-12 09:38:55', actor: 'system', action: 'lab.destroy', obj: 'lab_7c11 (таймер 4:00)', ip: '—' },
  { ts: '2026-12-12 09:36:20', actor: '@anyap', action: 'ctf.submit', obj: 'chal_c7 (верно)', ip: '10.44.2.88' },
  { ts: '2026-12-12 09:35:02', actor: '@admin', action: 'role.change', obj: '@vlas → author', ip: '10.44.0.2' },
  { ts: '2026-12-12 09:33:47', actor: '@test77', action: 'auth.fail', obj: 'rate-limit ×5', ip: '198.51.100.23' },
];

export const reviewQueue = [
  { id: 'r1', student: '@anyap', task: 'Проект: API магазина + отчёт об уязвимостях', level: 2, age: '2 ч', lang: 'Python', xp: 420,
    code: `@app.get("/products/{pid}")
def get_product(pid: int):
    return db.get(Product, pid)   # IDOR: нет проверки владельца категории`,
    rubric: ['Корректность', 'Безопасность', 'Читаемость', 'Отчёт'] },
  { id: 'r2', student: '@ilya', task: 'Мини-проект: заметки с авторизацией', level: 1, age: '5 ч', lang: 'Python', xp: 260,
    code: `def login(user, pw):
    if hash_password(pw) == user.pw_hash:
        return issue_session(user)
    raise AuthError`,
    rubric: ['Корректность', 'Безопасность', 'Читаемость', 'Отчёт'] },
  { id: 'r3', student: '@devon', task: 'Отчёт: OWASP-галерея (найди и почини)', level: 2, age: '1 д', lang: 'Отчёт', xp: 300,
    code: `# Отчёт: XSS в /comments (stored)
# Уровень: high. Путь: POST /comments → innerHTML
# Рекомендация: textContent + CSP`,
    rubric: ['Полнота', 'Воспроизводимость', 'Рекомендации', 'Достоверность'] },
];

export const labTemplates = [
  { id: 't1', name: 'Vulnerable Flask API', tech: 'Docker Compose', note: '2 сервиса: API + Postgres, флаг в БД' },
  { id: 't2', name: 'Node XSS playground', tech: 'Docker', note: 'Хранит комментарии, выводит через innerHTML' },
  { id: 't3', name: 'Active Directory mini-lab', tech: 'Terraform + KVM', note: 'DC + 2 рабочие станции, 3 пользователя' },
  { id: 't4', name: 'SOC log stream', tech: 'Docker Compose', note: 'nginx + auth + 5000 синтетических строк' },
  { id: 't5', name: 'OSINT mini-network', tech: 'Docker Compose', note: '8 вымышленных сайтов, whois, соцсети' },
];

/* ——— входной тест ——— */
export type EntryQ = { id: number; diff: 0 | 1 | 2 | 3; topic: string; q: string; options: string[]; correct: number };
export const entryQuestions: EntryQ[] = [
  { id: 1, diff: 0, topic: 'Терминал', q: 'Какая команда показывает текущую директорию?', options: ['pwd', 'ls -a', 'cd', 'whoami'], correct: 0 },
  { id: 2, diff: 0, topic: 'Файлы', q: 'Что делает chmod 600 key.pem?', options: ['Делает файл исполняемым всеми', 'Оставляет доступ только владельцу', 'Удаляет файл', 'Шифрует файл'], correct: 1 },
  { id: 3, diff: 0, topic: 'Сеть', q: 'Что такое IP-адрес?', options: ['Имя сайта', 'Устройство в сети', 'Числовой идентификатор хоста', 'Порт сервера'], correct: 2 },
  { id: 4, diff: 1, topic: 'Python', q: 'Чем list отличается от tuple?', options: ['Ничем', 'tuple неизменяем', 'tuple только для строк', 'list нельзя индексировать'], correct: 1 },
  { id: 5, diff: 1, topic: 'HTTP', q: 'Какой статус вернёт сервер, если ресурс не найден?', options: ['200', '403', '404', '500'], correct: 2 },
  { id: 6, diff: 1, topic: 'Git', q: 'Что делает git merge?', options: ['Удаляет ветку', 'Соединяет историю веток', 'Откатывает коммит', 'Показывает диф'], correct: 1 },
  { id: 7, diff: 1, topic: 'SQL', q: 'Что вернёт SELECT * FROM users LIMIT 10?', options: ['Все строки', 'Первые 10 строк', '10 колонок', 'Ошибку'], correct: 1 },
  { id: 8, diff: 2, topic: 'Безопасность', q: 'Что такое SQL-инъекция?', options: ['Ошибка пароля', 'Внедрение SQL-кода через ввод', 'Перегрузка БД', 'Шифрование запроса'], correct: 1 },
  { id: 9, diff: 2, topic: 'Безопасность', q: 'Зачем нужна 2FA?', options: ['Ускорить вход', 'Второй фактор помимо пароля', 'Шифровать почту', 'Запомнить пароль'], correct: 1 },
  { id: 10, diff: 2, topic: 'Python', q: 'Что безопаснее хранить в БД вместо md5 пароля?', options: ['sha1', 'argon2id', 'base64', 'открытый текст'], correct: 1 },
  { id: 11, diff: 3, topic: 'Web', q: 'SameSite=Strict у cookie защищает от…', options: ['XSS', 'CSRF', 'SQL-инъекции', 'MITM на HTTPS'], correct: 1 },
  { id: 12, diff: 3, topic: 'Сеть', q: 'Что делает TLS-сертификат?', options: ['Шифрует DNS', 'Подтверждает идентичность сервера и шифрует канал', 'Фильтрует трафик', 'Хэширует пароли'], correct: 1 },
  { id: 13, diff: 3, topic: 'Git', q: 'Секрет попал в историю репозитория. Первый шаг?', options: ['Ничего, удалять не надо', 'Сменить секрет и вычистить историю', 'Сделать revert', 'Завести issue'], correct: 1 },
  { id: 14, diff: 2, topic: 'ОС', q: 'Что такое процесс в ОС?', options: ['Папка', 'Запущенная программа в памяти', 'Право доступа', 'Команда оболочки'], correct: 1 },
  { id: 15, diff: 1, topic: 'Веб', q: 'Из чего состоит URL?', options: ['Только домен', 'Протокол, хост, путь и параметры', 'IP и порт', 'Cookie и заголовки'], correct: 1 },
  { id: 16, diff: 3, topic: 'Крипто', q: 'Что такое «соль» при хэшировании паролей?', options: ['Ускоряющий коэффициент', 'Уникальное значение на пароль', 'Тип шифра', 'Секретный ключ'], correct: 1 },
];
