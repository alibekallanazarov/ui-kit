# Последний аудит

Часть скилла `config-audit`. Здесь только запись о последнем аудите: шаг 9 заменяет её новой, прежние записи — в истории git (`git log -p -- .claude/skills/config-audit/`).

2026-12-03, режим изменений: добавлены CI GitHub Actions (`.github/workflows/ci.yml`) с публикацией Storybook на Vercel, Dependabot для действий, их описание в `CLAUDE.md`, `README.md` и `.claude/rules/tooling.md` и пропуск блочных скаляров YAML в `enum-order.mjs`. CI локально не запускается, поэтому утверждения сверены с источниками: SHA `actions/checkout` v7.0.1 и `setup-vp` v1.22.0 — `git ls-remote`; Node.js из `.node-version`, кеш хранилища с ключом по `pnpm-lock.yaml` и шимы Vite+ в PATH — `ci.md` Vite+ и исходники `setup-vp` v1.22.0; `vp exec playwright install --with-deps chromium` — `docker.md` Vite+; `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` и `deploy --prebuilt` без `builds.json` — исходники `@vercel/cli-support` 68.3.0 (последняя версия). `enum-order.mjs` проверен временным YAML: строки внутри `run: |` пропускаются, ключи после него проверяются; по `ci.yml` он показывает только `steps` (исключение в `decisions.md`). Комментарии YAML перенесены жадно и не длиннее 120 символов. Исправлено:

- `.github/workflows/ci.yml` и `.claude/rules/tooling.md`: «pull request не получает секретов» неверно — по документации GitHub секреты не получают только запуски из форков и от Dependabot; публикацию из pull request исключает условие `if` шага с секретами. Проверка — новый эксперимент для CI в `experiments.md`.
- `SKILL.md`: открытый вопрос «Нет CI» устарел и удалён.

Измерения 4–6 не затронуты: код компонентов и сборка не менялись. Финальные проверки: `build` (151 файл, publint без замечаний), `check`, `test:coverage` — 946 тестов.
