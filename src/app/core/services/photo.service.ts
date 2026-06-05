import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ProgressPhoto, PaginatedResponse } from '../models';

export const PHOTO_CATEGORIES: Record<string, string> = {
  general: 'General',
  foundation: 'Foundation',
  framing: 'Framing',
  electrical: 'Electrical',
  plumbing: 'Plumbing',
  roofing: 'Roofing',
  finishing: 'Finishing',
  landscaping: 'Landscaping',
  safety: 'Safety',
  issue: 'Issue/Problem',
};

@Injectable({
  providedIn: 'root'
})
export class PhotoService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getSitePhotos(siteId: number, params?: { date?: string; from?: string; to?: string; category?: string; user_id?: number; page?: number }): Observable<PaginatedResponse<ProgressPhoto>> {
    let httpParams = new HttpParams();
    if (params?.date) httpParams = httpParams.set('date', params.date);
    if (params?.from) httpParams = httpParams.set('from', params.from);
    if (params?.to) httpParams = httpParams.set('to', params.to);
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.user_id) httpParams = httpParams.set('user_id', params.user_id.toString());
    if (params?.page) httpParams = httpParams.set('page', params.page.toString());

    return this.http.get<PaginatedResponse<ProgressPhoto>>(`${this.apiUrl}/sites/${siteId}/photos`, { params: httpParams });
  }

  uploadPhoto(siteId: number, data: FormData): Observable<ProgressPhoto> {
    return this.http.post<ProgressPhoto>(`${this.apiUrl}/sites/${siteId}/photos`, data);
  }

  getPhoto(photoId: number): Observable<ProgressPhoto> {
    return this.http.get<ProgressPhoto>(`${this.apiUrl}/photos/${photoId}`);
  }

  updatePhoto(photoId: number, data: { caption?: string; category?: string }): Observable<ProgressPhoto> {
    return this.http.put<ProgressPhoto>(`${this.apiUrl}/photos/${photoId}`, data);
  }

  deletePhoto(photoId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/photos/${photoId}`);
  }

  getCategories(): Observable<Record<string, string>> {
    return this.http.get<Record<string, string>>(`${this.apiUrl}/photo-categories`);
  }
}
