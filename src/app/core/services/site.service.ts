import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { Site, PaginatedResponse, User } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SiteService {
  private apiUrl = `${environment.apiUrl}/sites`;

  constructor(private http: HttpClient) {}

  getSites(params?: { status?: string; search?: string; page?: number }): Observable<PaginatedResponse<Site>> {
    let httpParams = new HttpParams();
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.page) httpParams = httpParams.set('page', params.page.toString());

    return this.http.get<PaginatedResponse<Site>>(this.apiUrl, { params: httpParams });
  }

  getSite(id: number): Observable<Site> {
    return this.http.get<Site>(`${this.apiUrl}/${id}`);
  }

  createSite(data: FormData): Observable<Site> {
    return this.http.post<Site>(this.apiUrl, data);
  }

  updateSite(id: number, data: FormData | Partial<Site>): Observable<Site> {
    if (data instanceof FormData) {
      data.append('_method', 'PUT');
      return this.http.post<Site>(`${this.apiUrl}/${id}`, data);
    }
    return this.http.put<Site>(`${this.apiUrl}/${id}`, data);
  }

  deleteSite(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  getSiteWorkers(siteId: number): Observable<(User & { today_attendance?: any; is_checked_in?: boolean })[]> {
    return this.http.get<(User & { today_attendance?: any; is_checked_in?: boolean })[]>(`${this.apiUrl}/${siteId}/workers`);
  }
}
