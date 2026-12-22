# Botayu (Ботаю)

**English** · [Русский](README.md)

Botayu helps students prepare for Russia’s Unified State Exam (ЕГЭ) and regional Olympiads. The [web app](https://31.76.27.247/) supports offline practice after the first module download. The repository also includes a Rust and Tauri 2 client for Android and macOS. The interface, exercises, and explanations are in Russian.

<p align="center">
  <img src="docs/screenshots/topics.png" width="31%" alt="Russian language home screen with mixed practice and topic cards">
  <img src="docs/screenshots/graph.png" width="31%" alt="Math exercise asking for the value of a quadratic function from its graph">
  <img src="docs/screenshots/feedback.png" width="31%" alt="Answer panel explaining how a Python loop updates an array in place">
</p>

Choose a subject, then pick a topic or start a mixed session. After a mistake, read the explanation and retry the same question. Guest progress stays on the device. Signed-in attempts sync to the server and contribute to a public weekly leaderboard under your nickname. AI feedback requires a Botayu account and a server-side VibeCode key for DeepSeek V4 Flash. Diagnostics and study plans also work offline.

## What you can practice

| Subject | Practice |
| --- | --- |
| Russian language | Review spelling, stress, grammar, and vocabulary. Search 2,140 questions from [FIPI’s public question bank](https://ege.fipi.ru/bank/index.php?proj=AF0ED3F2557F8FFC4C06F80B6803FD26). Of these, 921 have offline answer keys and explanations. |
| Advanced mathematics | Work through 19 topics or take a full practice set. The app checks numerical answers for questions 1–12. For questions 13–19, discuss your reasoning with the in-task assistant. |
| Computer science | Practice all 27 question types. Exercises that normally require separate files use small datasets shown on screen. |
| Physics | Practice 26 topics with numerical answers and written reasoning. |
| Regional Olympiads | Explore 37 adapted [Olympiad problems](https://vos.olimpiada.ru/tasks) in mathematics, physics, programming and robotics. |
| Programming | Choose Python or C++ in Settings. Trace loops, predict output, and fill in missing expressions. |
| Excel | Read tables, write formulas, and practice cell references, filtering, and sorting. Exercises use Russian Excel function names. |

Botayu is an independent project. It generates math and computer science exercises based on [FIPI’s 2027 exam specifications](https://fipi.ru/ege/demoversii-specifikacii-kodifikatory). The answer keys and explanations may contain errors.

## Run locally

Install Node.js with npm, Rust 1.92 or newer, and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your platform. From the repository root, run

```sh
npm ci
npm run dev
```

## Run the tests

The tests use Playwright to exercise the interface offline in WebKit.

```sh
npx playwright install webkit
npm test
```

## Build

### macOS

```sh
npm run tauri -- build --bundles app
```

The app bundle appears in `src-tauri/target/release/bundle/macos/`.

### Android ARM64

Install JDK 17, Android SDK Platform 36, and the Android NDK. Set `JAVA_HOME`, `ANDROID_HOME`, and `NDK_HOME`. The repository includes the Gradle project.

For a debug APK, run

```sh
rustup target add aarch64-linux-android
npm run android
```

For a release APK, run the following command and sign the resulting APK with your own Android signing key.

```sh
npm run tauri -- android build --target aarch64 --apk
```
