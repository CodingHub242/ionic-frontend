import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { DailyReport, PaginatedResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getSiteReports(siteId: number, params?: { from?: string; to?: string; page?: number }): Observable<PaginatedResponse<DailyReport>> {
    let httpParams = new HttpParams();
    if (params?.from) httpParams = httpParams.set('from', params.from);
    if (params?.to) httpParams = httpParams.set('to', params.to);
    if (params?.page) httpParams = httpParams.set('page', params.page.toString());

    return this.http.get<PaginatedResponse<DailyReport>>(`${this.apiUrl}/sites/${siteId}/reports`, { params: httpParams });
  }

  getReport(reportId: number): Observable<DailyReport> {
    return this.http.get<DailyReport>(`${this.apiUrl}/reports/${reportId}`);
  }

  generateReport(siteId: number, data: { date?: string; weather_notes?: string; additional_notes?: string }): Observable<DailyReport> {
    return this.http.post<DailyReport>(`${this.apiUrl}/sites/${siteId}/reports/generate`, data);
  }

  updateReport(reportId: number, data: { weather_notes?: string; additional_notes?: string }): Observable<DailyReport> {
    return this.http.put<DailyReport>(`${this.apiUrl}/reports/${reportId}`, data);
  }

  deleteReport(reportId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/reports/${reportId}`);
  }
}
