import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Inquiry {
  id?: number;
  propertyId: number;
  buyerId?: number;
  message: string;
  name: string;
  email: string;
  phone?: string;
  status: 'pending' | 'responded';
  Property?: {
    id: number;
    title: string;
    price: number;
  };
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class InquiryService {
  private apiUrl = 'http://localhost:5000/api/user-actions/inquiries';

  constructor(private http: HttpClient) {}

  sendInquiry(data: {
    propertyId: number;
    message: string;
    name: string;
    email: string;
    phone?: string;
  }): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  getSellerInquiries(): Observable<Inquiry[]> {
    return this.http.get<Inquiry[]>(`${this.apiUrl}/seller`);
  }
}
