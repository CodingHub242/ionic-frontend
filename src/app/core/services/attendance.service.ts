import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { Attendance, PaginatedResponse, TodayAttendanceResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Get attendance for a site
  getSiteAttendance(siteId: number, params?: { date?: string; from?: string; to?: string; user_id?: number }): Observable<PaginatedResponse<Attendance>> {
    let httpParams = new HttpParams();
    if (params?.date) httpParams = httpParams.set('date', params.date);
    if (params?.from) httpParams = httpParams.set('from', params.from);
    if (params?.to) httpParams = httpParams.set('to', params.to);
    if (params?.user_id) httpParams = httpParams.set('user_id', params.user_id.toString());

    return this.http.get<PaginatedResponse<Attendance>>(`${this.apiUrl}/sites/${siteId}/attendance`, { params: httpParams });
  }

  // Get today's attendance status for all workers at a site
  getTodayAttendance(siteId: number): Observable<TodayAttendanceResponse> {
    return this.http.get<TodayAttendanceResponse>(`${this.apiUrl}/sites/${siteId}/attendance/today`);
  }

  // Self check-in
  checkIn(siteId: number, data: { latitude?: number; longitude?: number; notes?: string }): Observable<Attendance> {
    return this.http.post<Attendance>(`${this.apiUrl}/sites/${siteId}/attendance/check-in`, data);
  }

  // Manager/Admin check-in a worker
  checkInWorker(siteId: number, workerId: number, data: { notes?: string }): Observable<Attendance> {
    return this.http.post<Attendance>(`${this.apiUrl}/sites/${siteId}/attendance/check-in/${workerId}`, data);
  }

  // Self check-out
  checkOut(attendanceId: number, data: { latitude?: number; longitude?: number; notes?: string }): Observable<Attendance> {
    return this.http.put<Attendance>(`${this.apiUrl}/attendance/${attendanceId}/check-out`, data);
  }

  // Manager/Admin check-out a worker
  checkOutWorker(attendanceId: number, data: { notes?: string }): Observable<Attendance> {
    return this.http.put<Attendance>(`${this.apiUrl}/attendance/${attendanceId}/check-out-by-manager`, data);
  }

  // Get my attendance history
  getMyHistory(params?: { from?: string; to?: string; page?: number }): Observable<PaginatedResponse<Attendance>> {
    let httpParams = new HttpParams();
    if (params?.from) httpParams = httpParams.set('from', params.from);
    if (params?.to) httpParams = httpParams.set('to', params.to);
    if (params?.page) httpParams = httpParams.set('page', params.page.toString());

    return this.http.get<PaginatedResponse<Attendance>>(`${this.apiUrl}/attendance/my-history`, { params: httpParams });
  }

  // Get attendance summary
  getAttendanceSummary(siteId: number, from: string, to: string): Observable<any> {
    const params = new HttpParams().set('from', from).set('to', to);
    return this.http.get<any>(`${this.apiUrl}/sites/${siteId}/attendance/summary`, { params });
  }
}
