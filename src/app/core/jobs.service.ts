import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export interface Job {
  id: number;
  name: string;
  description: string;
}

interface ApiDataResponse<T> {
  response: { status: boolean };
  data: T;
}

@Injectable({ providedIn: 'root' })
export class JobsService {
  private readonly http = inject(HttpClient);

  listJobs(): Observable<Job[]> {
    return this.http
      .get<ApiDataResponse<Job[]>>('/jobs/list')
      .pipe(map((response) => response.data));
  }
}
