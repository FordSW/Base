/* Трек B. Go → DevSecOps (AppSec-интеграция) — данные по ТЗ */

export const trackB = {
  code: 'B',
  name: 'Go + DevSecOps',
  total: '25–36 недель (~6–8 мес.)',
  tempo: '10–15 ч/нед (part-time) или 25–30 ч/нед (интенсив)',
  positioning:
    'Go выбран не только как backend-язык, но и как язык инфраструктурной безопасности: Trivy, cosign, kubescape, govulncheck и многие сканеры написаны на Go. Go-бинарник естественно упаковывается в минимальный контейнер, а toolchain включает встроенные средства анализа уязвимостей и race detection — редкая для учебного трека связность: backend напрямую переиспользуется в DevSecOps-практике.',
  roles: [
    'Junior Go Backend Developer с security-уклоном',
    'Junior DevSecOps / Platform Security Engineer',
    'AppSec-инженер с инфраструктурным профилем',
  ],
  goal:
    'Спроектировать и реализовать Go-сервис, выявить и устранить уязвимости на уровне кода, упаковать в минимальный контейнер и настроить CI/CD, где проверки безопасности — блокирующий quality gate, а не декоративный шаг.',
};

export const results = [
  { id: 'R1', text: 'Реализовать Go-сервис с HTTP API, аутентификацией, авторизацией и работой с PostgreSQL, используя идиоматичные паттерны Go', artifact: 'Репозиторий проекта №1' },
  { id: 'R2', text: 'Объяснить и продемонстрировать защиту минимум от 8 из 10 категорий OWASP Top 10 2025 в Go-контексте', artifact: 'Отчёт по проекту №2 + лабы' },
  { id: 'R3', text: 'Настроить CI-workflow: SAST (gosec), SCA (govulncheck + Nancy/Trivy), secret scanning (Gitleaks), сканирование контейнера (Trivy)', artifact: 'Репозиторий проекта №3' },
  { id: 'R4', text: 'Собрать минимальный distroless-образ Go-сервиса и подписать его через cosign', artifact: 'Dockerfile + CI-шаг подписи' },
  { id: 'R5', text: 'Объяснить архитектуру supply chain атаки и реализовать базовые контрмеры (pin-by-SHA, подпись артефактов, SBOM)', artifact: 'README security + CI-конфигурация' },
];

export const audience = [
  { p: 'Стартовый уровень', r: 'Нет опыта в Go и DevSecOps; допускается минимальный опыт в другом языке (переменные, функции, базовые типы)' },
  { p: 'Обязательная база', r: 'Командная строка Linux/macOS, Git (commit, branch, merge, PR), понимание HTTP (методы, статусы, заголовки)' },
  { p: 'Желательно', r: 'Английский на уровне чтения технической документации (основные источники — англоязычные)' },
  { p: 'Темп', r: '10–15 часов в неделю (part-time) или 25–30 часов в неделю (интенсив)' },
];

export type BModule = {
  n: number;
  name: string;
  weeks: string;
  goal: string;
  rows: { topic: string; content: string; practice: string }[];
  minimum: string;
  tools?: string[];
};

export const bModules: BModule[] = [
  {
    n: 0,
    name: 'Входная база',
    weeks: '2–3 недели',
    goal: 'Выровнять предварительные навыки, без которых Go-трек и DevSecOps-практика будут пробуксовывать.',
    rows: [
      { topic: 'Командная строка', content: 'Навигация, pipes, переменные окружения, базовые утилиты (grep, curl, jq)', practice: 'Собрать простой shell-скрипт, обращающийся к HTTP API' },
      { topic: 'Git', content: 'Ветвление, merge, PR, разрешение конфликтов', practice: 'Создать репозиторий и сделать PR с ревью самого себя' },
      { topic: 'HTTP', content: 'Заголовки, cookies, CORS, разница между аутентификацией и авторизацией', practice: 'Объяснить, что происходит при Authorization: Bearer <token>' },
    ],
    minimum: 'CLI-скрипт к API, PR с разрешённым конфликтом, устный разбор Bearer-токена.',
    tools: ['bash', 'curl', 'jq', 'git'],
  },
  {
    n: 1,
    name: 'Go Backend Core',
    weeks: '8–12 недель',
    goal: 'Научиться писать идиоматичный Go-код, достаточный для самостоятельной разработки backend-сервиса.',
    rows: [
      { topic: '1.1 Fundamentals', content: 'Синтаксис, типы, slices, maps, структуры, методы, интерфейсы, обработка ошибок', practice: 'Tour of Go + задачи на типы и интерфейсы' },
      { topic: '1.2 Tooling & Modules', content: 'go mod, go work, линтеры, форматтеры, Makefile, базовая CI-гигиена', practice: 'gofmt, go vet, golangci-lint в репозитории' },
      { topic: '1.3 Concurrency', content: 'Горутины, каналы, select, sync, context, race detector', practice: 'Конкурентный обработчик запросов без data race (go test -race)' },
      { topic: '1.4 Standard Library & HTTP', content: 'net/http, encoding/json, log/slog, middleware-паттерны', practice: 'HTTP-сервер без фреймворка, затем с роутером' },
      { topic: '1.5 Databases', content: 'database/sql, параметризованные запросы, миграции', practice: 'PostgreSQL; миграции через goose или аналог' },
      { topic: '1.6 Testing', content: 'Unit, table-driven, fuzzing, benchmarks', practice: 'go test, go test -fuzz; покрытие ключевых функций ≥ 60%' },
    ],
    minimum: 'P1: CRUD-сервис с PostgreSQL, эндпоинты /register, /login, /me, middleware логирования и извлечения пользователя из контекста. Без внешней аутентификации (она появится в модуле 2 как security-усиление).',
    tools: ['go', 'golangci-lint', 'goose', 'postgresql'],
  },
  {
    n: 2,
    name: 'Go AppSec: безопасный код и OWASP Top 10 2025',
    weeks: '6–8 недель',
    goal: 'Перейти от «работающего» кода к «безопасному» коду и научиться видеть уязвимости до запуска сканеров.',
    rows: [
      { topic: '2.1 Карта OWASP Top 10 2025', content: 'A01 Broken Access Control (BOLA/BFLA), A02 Security Misconfiguration, A03 Supply Chain Failures, A10 Mishandling of Exceptional Conditions', practice: 'Сопоставить каждую категорию с типичными Go-ошибками' },
      { topic: '2.2 Валидация и инъекции', content: 'Параметризованные запросы, запрет конкатенации SQL, безопасный exec.Command (без sh -c), экранирование шаблонов', practice: 'gosec G201–G203 (SQLi), G204 (command injection)' },
      { topic: '2.3 Аутентификация и авторизация', content: 'JWT: verify, а не decode; RBAC; проверка владельца объекта (BOLA)', practice: 'golang-jwt/jwt, middleware авторизации; запрет InsecureSkipVerify: true' },
      { topic: '2.4 Обработка ошибок', content: 'Не отдавать клиенту stack traces и err.Error(); корректное закрытие ресурсов; defer без утечек', practice: 'errors.Is/errors.As; slog вместо логирования чувствительных данных' },
      { topic: '2.5 Криптография и секреты', content: 'Хеширование паролей (bcrypt/argon2), генерация токенов, запрет hardcoded credentials', practice: 'gosec G101; Gitleaks как pre-commit hook' },
      { topic: '2.6 Security headers и конфигурация', content: 'CSP, HSTS, X-Content-Type-Options, отключение отладочных эндпоинтов в проде', practice: 'Middleware security headers; флаги сборки -trimpath' },
    ],
    minimum: 'P2: JWT + RBAC + BOLA-проверки в CRUD-сервисе; gosec без High/Critical; минимум 10 лабораторий PortSwigger Web Security Academy, релевантных Go-контексту (SQLi, broken access control, JWT, command injection). Ключевой источник: OWASP Go Secure Coding Practices Guide.',
    tools: ['gosec', 'golang-jwt', 'gitleaks', 'portswigger labs'],
  },
  {
    n: 3,
    name: 'DevSecOps: безопасный CI/CD для Go-проекта',
    weeks: '5–7 недель',
    goal: 'Преобразовать локальные security-практики в автоматические проверки, которые невозможно обойти при мерже.',
    rows: [
      { topic: '3.1 Архитектура пайплайна', content: '8 стадий: lint+gosec → тесты+race → SCA → secrets → сборка → сканирование → подпись → SARIF', practice: 'Собрать порядок стадий и обосновать каждый гейт' },
      { topic: '3.2 Инструментальный минимум', content: 'gosec, govulncheck, Nancy, Gitleaks, Trivy — критерии прохождения каждого', practice: 'Таблица инструментов с порогами в репозитории' },
      { topic: '3.3 Supply chain (2026)', content: 'Компрометация aquasecurity/trivy-action в марте 2026: credential stealer ~12 часов. Правило: pin-by-SHA для любого стороннего action', practice: 'Объяснить риск mutable tag и продемонстрировать pin-by-SHA в workflow' },
      { topic: '3.4 Практический минимум', content: '.github/workflows/security.yml на каждый push и PR', practice: 'Пайплайн краснеет на внесённой уязвимости и зеленеет после фикса' },
    ],
    minimum: 'P3: workflow с golangci-lint+gosec, govulncheck, gitleaks detect, trivy image --exit-code 1 --severity HIGH,CRITICAL, выгрузкой SARIF. Критерий: демонстрация «красного» и «зелёного» прогонов.',
    tools: ['github actions', 'golangci-lint', 'govulncheck', 'nancy', 'gitleaks', 'trivy', 'sarif'],
  },
  {
    n: 4,
    name: 'Container Security и Supply Chain для Go',
    weeks: '4–6 недель',
    goal: 'Освоить слой, который отличает «backend-разработчика, знающего про сканеры» от DevSecOps-инженера.',
    rows: [
      { topic: '4.1 Multi-stage build', content: 'Сборка статического бинарника (CGO_ENABLED=0) и копирование в минимальный runtime-образ', practice: 'Dockerfile с builder-stage и distroless/scratch финалом' },
      { topic: '4.2 Distroless / минимальные образы', content: 'Отсутствие shell и пакетного менеджера сокращает поверхность атаки; ограничения подхода', practice: 'Сравнить размер и CVE-профиль golang:1.24 vs distroless/static' },
      { topic: '4.3 SBOM', content: 'Генерация Software Bill of Materials', practice: 'trivy fs --format cyclonedx или syft; SBOM к релизу' },
      { topic: '4.4 Подпись и верификация', content: 'cosign keyless/key-based; подпись хранится в OCI registry рядом с образом', practice: 'Подписать в CI; cosign verify перед деплоем' },
      { topic: '4.5 OWASP A03:2025', content: 'Компрометация зависимостей, build tools, артефактов, CI/CD', practice: 'Чек-лист supply chain контролей для своего проекта' },
    ],
    minimum: 'P4: финальный образ distroless с минимальным runtime-слоем, подписанный cosign, с SBOM в CI-артефактах; README с разделом «Supply chain controls» и обоснованием каждого контроля.',
    tools: ['docker', 'distroless', 'syft', 'cosign', 'sigstore'],
  },
];

export const pipelineStages = [
  { id: 'lint', n: 1, name: 'Lint + форматирование', tool: 'golangci-lint (+ gosec)', kind: 'SAST', required: true },
  { id: 'test', n: 2, name: 'Тесты + race detector', tool: 'go test -race ./...', kind: 'корректность', required: true },
  { id: 'sca', n: 3, name: 'SCA (зависимости)', tool: 'govulncheck + Nancy', kind: 'SCA', required: true },
  { id: 'secrets', n: 4, name: 'Secret scanning', tool: 'Gitleaks', kind: 'secrets', required: true },
  { id: 'build', n: 5, name: 'Сборка контейнера', tool: 'multi-stage build', kind: 'build', required: true },
  { id: 'scan', n: 6, name: 'Сканирование контейнера', tool: 'Trivy (OS, deps, IaC, secrets)', kind: 'container', required: true },
  { id: 'sign', n: 7, name: 'Подпись артефакта', tool: 'cosign (keyless/key-based)', kind: 'supply chain', required: false },
  { id: 'sarif', n: 8, name: 'Публикация результатов', tool: 'SARIF → Security tab', kind: 'visibility', required: false },
];

export const toolTable = [
  { layer: 'SAST', tool: 'gosec (в составе golangci-lint)', check: 'AST/SSA Go-кода: инъекции, hardcoded credentials, weak crypto, права файлов', crit: 'Нет findings High/Critical (или все задокументированы)' },
  { layer: 'SCA', tool: 'govulncheck', check: 'Уязвимости в зависимостях, которые фактически вызываются кодом (call-graph)', crit: 'Нет вызываемых High/Critical' },
  { layer: 'SCA (доп.)', tool: 'Nancy', check: 'go.sum через OSS Index / Sonatype, лицензионные риски', crit: 'Нет новых Critical к baseline' },
  { layer: 'Secrets', tool: 'Gitleaks', check: 'Утечки токенов, ключей, паролей в коде и истории', crit: 'Нет детекций; pre-commit блокирует коммит' },
  { layer: 'Container', tool: 'Trivy', check: 'ОС-пакеты, Go-зависимости, IaC-мисконфиги, SBOM', crit: 'Нет Critical с доступным фиксом (или исключение задокументировано)' },
];

export const projects = [
  { id: 'P1', name: 'Go CRUD API с PostgreSQL', comp: 'REST, миграции, middleware логирования, graceful shutdown', mods: 'Модуль 1', req: true },
  { id: 'P2', name: 'Защищённый Go API (эволюция P1)', comp: 'JWT + RBAC + BOLA-проверки + security headers + gosec clean', mods: 'Модули 1–2', req: true },
  { id: 'P3', name: 'Security-hardened CI/CD для P2', comp: 'Workflow: gosec, govulncheck, Gitleaks, Trivy, pin-by-SHA', mods: 'Модуль 3', req: true },
  { id: 'P4', name: 'Container & Supply Chain hardening', comp: 'Multi-stage distroless, cosign-подпись, SBOM, cosign verify', mods: 'Модуль 4', req: true },
  { id: 'P5', name: 'IaC-сканирование (опционально)', comp: 'Terraform/K8s-манифесты для P4 + Trivy config / Checkov в CI', mods: 'Модуль 4, расширение', req: false },
];

export const dod = [
  { id: 'd1', cat: 'Backend', text: 'P1 и P2 развёрнуты локально (docker compose или процесс + PostgreSQL); API покрыт интеграционными тестами; go test -race ./... проходит без data race.' },
  { id: 'd2', cat: 'AppSec', text: 'gosec не выдаёт High/Critical в P2 (или исключение задокументировано в #nosec с обоснованием); обучающийся объясняет на своём коде закрытие минимум 8 категорий OWASP Top 10 2025.' },
  { id: 'd3', cat: 'DevSecOps', text: 'P3 содержит workflow, который падает при внесении уязвимости (демонстрация «красного» и «зелёного» прогонов); все сторонние actions закреплены по SHA.' },
  { id: 'd4', cat: 'Container / Supply Chain', text: 'P4 — distroless-образ, подписанный cosign, с приложенным SBOM; cosign verify проходит; README объясняет выбор базового образа.' },
  { id: 'd5', cat: 'Документации', text: 'Ни один проект не ограничивается кодом: security-обоснования в README или отдельном SECURITY.md.' },
];

export const schedule = [
  { stage: '0', module: 'Входная база', dur: '2–3 нед', art: 'Навыки CLI + Git + HTTP' },
  { stage: '1', module: 'Go Backend Core', dur: '8–12 нед', art: 'P1' },
  { stage: '2', module: 'Go AppSec / OWASP', dur: '6–8 нед', art: 'P2 + отчёт по лабам' },
  { stage: '3', module: 'DevSecOps CI/CD', dur: '5–7 нед', art: 'P3' },
  { stage: '4', module: 'Container & Supply Chain', dur: '4–6 нед', art: 'P4 (+P5 опционально)' },
];

export const sources = [
  { use: 'Backend-роадмап по Go (2026, рус.)', src: 'Develp10/golangroadmap2026', note: '19 модулей, от нуля до продакшена, практика в каждом модуле' },
  { use: 'Secure coding на Go', src: 'OWASP Go Secure Coding Practices Guide', note: 'Официальное руководство для Go-веб-разработчиков' },
  { use: 'SAST для Go', src: 'gosec', note: 'AST/SSA-анализ: G101, G201–G203, G204' },
  { use: 'SCA для Go (основной)', src: 'govulncheck', note: 'Call-graph анализ, минимальный false-positive rate' },
  { use: 'SCA для Go (дополнительный)', src: 'Nancy', note: 'Другой корпус advisory, лицензионные риски' },
  { use: 'Secret scanning', src: 'Gitleaks', note: 'Pre-commit + CI, 150+ детекторов' },
  { use: 'Container / IaC scanning', src: 'Trivy', note: 'ОС, зависимости, IaC, секреты, SBOM в одном бинарнике' },
  { use: 'Подпись артефактов', src: 'cosign (Sigstore)', note: 'Keyless / key-based, подпись в OCI registry' },
  { use: 'Минимальные образы', src: 'Distroless / Chainguard static', note: 'Сокращение поверхности атаки; важно понимать ограничения' },
  { use: 'Канон уязвимостей', src: 'OWASP Top 10 2025', note: 'A03 Supply Chain Failures — новая категория с наивысшей частотой; A02 — #2' },
];

export const recommendations = [
  { t: 'Не разделять Go и DevSecOps на последовательные «курсы»', d: 'Встраивать security-инструменты с момента первого Go-модуля: gosec локально ещё до CI, Gitleaks — как pre-commit hook с первого коммита.' },
  { t: 'Приоритет практики над видео', d: 'Каждый подмодуль закрывается кодом, который попадает в портфолио. Roadmap 2026 построен на принципе «практика > видосы».' },
  { t: 'Обязательная демонстрация «красного» пайплайна', d: 'Показать, что пайплайн действительно блокирует уязвимость, а не только проходит на чистом коде.' },
  { t: 'Supply chain — с первого контейнера', d: 'Pin-by-SHA, lockfile, SBOM, подпись — базовая гигиена, учитывая реальную компрометацию trivy-action в 2026 г.' },
  { t: 'Один стек, одна СУБД, один CI-провайдер', d: 'PostgreSQL + GitHub Actions + Docker. Расширение (Kubernetes, Terraform, альтернативные сканеры) — только после закрытия критериев приёмки.' },
];
