import { Injectable } from "@nestjs/common";
import {
  firstValueFrom,
  toArray,
  from,
  of,
  switchMap,
  map,
  mergeAll,
  take,
  Observable,
} from "rxjs";
import axios from "axios";

@Injectable()
export class RxjsService {
  private readonly githubURL = "https://api.github.com/search/repositories?q=";
  private readonly gitlabURL = "https://gitlab.com/api/v4/projects?search=";

  /** Задание 1. Запрос к GitHub API с использованием RxJS (пример из лекции). */
  private getGithub(text: string, count: number): Observable<any> {
    return from(axios.get(`${this.githubURL}${text}`))
      .pipe(
        map((res: any) => res.data.items),
        mergeAll(),
      )
      .pipe(take(count));
  }

  /** Задание 2. Аналогичный запрос к другому общедоступному API — GitLab. */
  private getGitlab(text: string, count: number): Observable<any> {
    return from(axios.get(`${this.gitlabURL}${text}`))
      .pipe(
        // GitLab возвращает сразу массив проектов, без обёртки items
        map((res: any) => res.data),
        mergeAll(),
      )
      .pipe(take(count));
  }

  searchRepositories(text: string, hub: string): Promise<any> {
    const source$ = of(hub).pipe(
      // В зависимости от параметра hub выбираем поток с запросом к нужному API
      switchMap((hub: string) =>
        hub === "gitlab" ? this.getGitlab(text, 10) : this.getGithub(text, 10),
      ),
    );

    return firstValueFrom(source$.pipe(toArray()));
  }
}
