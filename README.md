# Ботаю

[English](README.en.md) · **Русский**

Офлайн-тренажёр для подготовки к ЕГЭ на Android и macOS. Приложение написано на Rust и Tauri 2. Задания, проверка ответов и статистика работают на устройстве.

<p align="center">
  <img src="docs/screenshots/topics.png" width="31%" alt="Выбор темы для тренировки по русскому языку">
  <img src="docs/screenshots/graph.png" width="31%" alt="Задание по математике на определение значения функции по графику">
  <img src="docs/screenshots/feedback.png" width="31%" alt="Разбор задачи по Python с пошаговым изменением элементов массива">
</p>

- Русский язык — тематические тренировки, словари и поиск по 2 140 заданиям [открытого банка ФИПИ](https://ege.fipi.ru/bank/index.php?proj=AF0ED3F2557F8FFC4C06F80B6803FD26). Для 446 заданий подготовлены локальные ключи и пояснения.
- Профильная математика — 19 тем, графики и чертежи. Во второй части предлагается самостоятельно сверить решение с разбором.
- Информатика — 27 тем и тренировочный вариант с компактными наборами данных.
- Программирование и Excel — отдельная практика по коду, таблицам и формулам. В настройках можно выбрать Python или C++.

Задачи по математике и информатике генерируются по [структуре ЕГЭ 2027](https://fipi.ru/ege/demoversii-specifikacii-kodifikatory). «Ботаю» — независимый проект. В ответах и разборах возможны ошибки.

## Запуск

Установите Node.js с npm, Rust и [системные зависимости Tauri](https://v2.tauri.app/start/prerequisites/). Выполните в корне проекта

```sh
npm ci
npm run dev
```

## Тесты

```sh
npx playwright install webkit
npm test
```

## Сборка

На macOS для сборки приложения выполните `npm run tauri -- build --bundles app`.

Для Android ARM64 настройте JDK 17, Android SDK 36 и NDK. Задайте переменные окружения `JAVA_HOME`, `ANDROID_HOME` и `NDK_HOME`. Проект Gradle уже включён в репозиторий.

```sh
rustup target add aarch64-linux-android
npm run android
```

Команда собирает отладочный APK. Для релизной сборки используйте `npm run tauri -- android build --target aarch64 --apk` и подпишите APK своим ключом.
