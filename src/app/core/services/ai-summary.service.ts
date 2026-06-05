import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DailyReport, ApiResponse, Attendance, MaterialLog, ProgressPhoto } from '../models';

export interface AISummaryRequest {
  site_id: number;
  date: string;
}

export interface AISummaryData {
  attendance: Attendance[];
  materials: MaterialLog[];
  photos: ProgressPhoto[];
  total_workers: number;
  total_hours: number;
  materials_used_count: number;
  photos_count: number;
}

@Injectable({
  providedIn: 'root'
})
export class AISummaryService {
  private http = inject(HttpClient);

  private generatingSubject = new BehaviorSubject<boolean>(false);
  public generating$ = this.generatingSubject.asObservable();

  /**
   * Generate an AI summary for a specific site and date
   * This calls the Laravel backend which uses OpenAI GPT-4o
   */
  generateSummary(siteId: number, date: string): Observable<DailyReport> {
    this.generatingSubject.next(true);
    
    return this.http.post<ApiResponse<DailyReport>>(
      `${environment.apiUrl}/sites/${siteId}/reports/generate`,
      { date }
    ).pipe(
      map(response => response.data),
      tap({
        next: () => this.generatingSubject.next(false),
        error: () => this.generatingSubject.next(false)
      })
    );
  }

  /**
   * Get existing report for a site and date
   */
  getReport(siteId: number, date: string): Observable<DailyReport | null> {
    return this.http.get<ApiResponse<DailyReport>>(
      `${environment.apiUrl}/sites/${siteId}/reports`,
      { params: { date } }
    ).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get all reports for a site
   */
  getReports(siteId: number): Observable<DailyReport[]> {
    return this.http.get<ApiResponse<DailyReport[]>>(
      `${environment.apiUrl}/sites/${siteId}/reports`
    ).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get preview data for summary generation (without generating)
   */
  getSummaryPreview(siteId: number, date: string): Observable<AISummaryData> {
    return this.http.get<ApiResponse<AISummaryData>>(
      `${environment.apiUrl}/sites/${siteId}/reports/preview`,
      { params: { date } }
    ).pipe(
      map(response => response.data)
    );
  }

  /**
   * Delete a report
   */
  deleteReport(reportId: number): Observable<void> {
    return this.http.delete<void>(
      `${environment.apiUrl}/reports/${reportId}`
    );
  }

  /**
   * Check if generating
   */
  isGenerating(): boolean {
    return this.generatingSubject.getValue();
  }
}
