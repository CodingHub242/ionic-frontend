import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { Material, MaterialLog, PaginatedResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class MaterialService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Materials CRUD
  getMaterials(params?: { search?: string; category?: string }): Observable<PaginatedResponse<Material>> {
    let httpParams = new HttpParams();
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.category) httpParams = httpParams.set('category', params.category);

    return this.http.get<PaginatedResponse<Material>>(`${this.apiUrl}/materials`, { params: httpParams });
  }

  createMaterial(data: Partial<Material>): Observable<Material> {
    return this.http.post<Material>(`${this.apiUrl}/materials`, data);
  }

  updateMaterial(id: number, data: Partial<Material>): Observable<Material> {
    return this.http.put<Material>(`${this.apiUrl}/materials/${id}`, data);
  }

  deleteMaterial(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/materials/${id}`);
  }

  // Material Logs
  getSiteMaterialLogs(siteId: number, params?: { date?: string; from?: string; to?: string; material_id?: number; type?: string }): Observable<PaginatedResponse<MaterialLog>> {
    let httpParams = new HttpParams();
    if (params?.date) httpParams = httpParams.set('date', params.date);
    if (params?.from) httpParams = httpParams.set('from', params.from);
    if (params?.to) httpParams = httpParams.set('to', params.to);
    if (params?.material_id) httpParams = httpParams.set('material_id', params.material_id.toString());
    if (params?.type) httpParams = httpParams.set('type', params.type);

    return this.http.get<PaginatedResponse<MaterialLog>>(`${this.apiUrl}/sites/${siteId}/material-logs`, { params: httpParams });
  }

  createMaterialLog(siteId: number, data: Partial<MaterialLog>): Observable<MaterialLog> {
    return this.http.post<MaterialLog>(`${this.apiUrl}/sites/${siteId}/material-logs`, data);
  }

  updateMaterialLog(logId: number, data: Partial<MaterialLog>): Observable<MaterialLog> {
    return this.http.put<MaterialLog>(`${this.apiUrl}/material-logs/${logId}`, data);
  }

  deleteMaterialLog(logId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/material-logs/${logId}`);
  }

  getMaterialSummary(siteId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/sites/${siteId}/materials/summary`);
  }
}
