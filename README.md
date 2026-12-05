# RxJS Search API 🔍

RESTful API для поиска по GitHub и GitLab, построенный на фреймворке NestJS с использованием потоков RxJS.
Проект создан в рамках домашнего задания «2.4. Потоки RxJS» и демонстрирует работу с операторами RxJS (`from`, `of`, `switchMap`, `map`, `mergeAll`, `take`, `toArray`, `firstValueFrom`).

## Содержание
- [Технологии](#технологии)
- [Установка и запуск](#установка-и-запуск)
- [API Эндпоинты](#api-эндпоинты)
- [Как это работает](#как-это-работает)
- [Структура проекта](#структура-проекта)

## Технологии

- **NestJS 10** - прогрессивный фреймворк для Node.js приложений
- **RxJS 7** - библиотека реактивных потоков (основной инструмент задания)
- **Axios** (`@nestjs/axios`) - HTTP-клиент, заворачиваемый в поток RxJS
- **TypeScript** - типизированный JavaScript

## Установка и запуск

### Предварительные требования
- Установленный Node.js (версия 18 или выше)
- Установленный npm (менеджер пакетов)

```bash
# Клонируйте репозиторий
git clone https://github.com/jenycher/ndtf-rxjs.git
cd ndtf-rxjs

# Установите зависимости
npm install
```

### Запуск

```bash
# Режим разработки (с горячей перезагрузкой)
npm run start:dev
```

Приложение запустится на `http://localhost:3000`

## API Эндпоинты

| Метод | URL | Описание |
|-------|-----|----------|
| `GET` | `/rxjs/repositories?text=...&hub=github` | Поиск репозиториев по GitHub API |
| `GET` | `/rxjs/repositories?text=...&hub=gitlab` | Поиск проектов по GitLab API |

| Параметр | Описание |
|----------|----------|
| `text` | Текст поискового запроса |
| `hub` | Источник поиска: `github` (по умолчанию) или `gitlab` |

### Пример запроса

```bash
curl "http://localhost:3000/rxjs/repositories?text=rust&hub=gitlab"
```

**Ответ (200 OK)** — первые 10 найденных проектов:

```json
[
  {
    "id": 1440164,
    "name": "gitlab-rust",
    "path_with_namespace": "gitlab-org/gitlab-rust",
    ...
  }
]
```

## Как это работает

Поисковая логика находится в `src/rxjs/rxjs.service.ts` и целиком построена на операторах RxJS.

### Задание 1 - запрос к GitHub API

```typescript
private getGithub(text: string, count: number): Observable<any> {
  return from(axios.get(`${this.githubURL}${text}`))
    .pipe(
      map((res: any) => res.data.items),
      mergeAll(),
    )
    .pipe(take(count));
}
```

`from` превращает промис axios в поток, `map` извлекает массив результатов, `mergeAll` разворачивает массив в поток элементов, `take(count)` отбирает первые 10.

### Задание 2 - запрос к GitLab API

```typescript
private getGitlab(text: string, count: number): Observable<any> {
  return from(axios.get(`${this.gitlabURL}${text}`))
    .pipe(
      map((res: any) => res.data), // GitLab возвращает массив без обёртки items
      mergeAll(),
    )
    .pipe(take(count));
}
```

### Выбор источника через RxJS

```typescript
searchRepositories(text: string, hub: string): Promise<any> {
  const source$ = of(hub).pipe(
    switchMap((hub: string) =>
      hub === "gitlab" ? this.getGitlab(text, 10) : this.getGithub(text, 10),
    ),
  );

  return firstValueFrom(source$.pipe(toArray()));
}
```

Параметр `hub` становится элементом потока (`of(hub)`), `switchMap` динамически выбирает поток - запрос к GitHub или GitLab, `toArray` собирает элементы обратно в массив, `firstValueFrom` превращает итоговый поток в промис для контроллера.

## Структура проекта

```
ndtf-rxjs/
├── src/
│   ├── rxjs/
│   │   ├── interfaces/
│   │   │   └── text-param.ts         # интерфейс параметров запроса (text, hub)
│   │   ├── rxjs.controller.ts        # Контроллер (маршрут /rxjs/repositories)
│   │   ├── rxjs.service.ts           # Сервис (логика поиска на RxJS)
│   │   └── rxjs.module.ts            # Модуль
│   ├── app.controller.ts             # Корневой контроллер
│   ├── app.module.ts                 # Корневой модуль
│   └── main.ts                       # Точка входа
├── test/                             # E2E тесты
├── package.json
├── tsconfig.json
├── nest-cli.json
└── README.md
```

## Тесты

| Команда | Описание |
|---------|----------|
| `npm run test` | Юнит-тесты (jest) |
| `npm run test:e2e` | E2E тесты (supertest) |

## Лицензия

UNLICENSED (учебный проект)
