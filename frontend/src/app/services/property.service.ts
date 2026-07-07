import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Property {
  id?: number;
  title: string;
  type: string;
  description: string;
  price: number;
  address: string;
  city: string;
  state: string;
  amenities?: string; // JSON string
  bedrooms: number;
  bathrooms: number;
  areaSize: number;
  latitude?: number;
  longitude?: number;
  status?: 'pending' | 'approved' | 'rejected';
  availability?: 'available' | 'sold' | 'rented';
  viewsCount?: number;
  sellerId?: number;
  images?: Array<{ id: number; imageUrl: string }>;
  Seller?: {
    name: string;
    phone: string;
    companyName?: string;
    rating?: number;
  };
  matchScore?: number; // Calculated dynamically for recommended properties
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PropertyService {
  private apiUrl = 'http://localhost:5000/api/properties';

  constructor(private http: HttpClient) {}

  getProperties(filters: any = {}): Observable<Property[]> {
    let params = new HttpParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        params = params.set(key, filters[key]);
      }
    });
    return this.http.get<Property[]>(this.apiUrl, { params });
  }

  getProperty(id: number): Observable<Property> {
    return this.http.get<Property>(`${this.apiUrl}/${id}`);
  }

  getSimilarProperties(id: number): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/${id}/similar`);
  }

  getRecommendations(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/recommendations`);
  }

  createProperty(formData: FormData): Observable<Property> {
    return this.http.post<Property>(this.apiUrl, formData);
  }

  updateProperty(id: number, formData: FormData): Observable<Property> {
    return this.http.put<Property>(`${this.apiUrl}/${id}`, formData);
  }

  deleteProperty(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
