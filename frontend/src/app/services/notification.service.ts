import { Injectable, signal, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { AuthService } from './auth.service';

export interface AppNotification {
  id: number;
  userId: number;
  message: string;
  type: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = 'http://localhost:5000/api/user-actions/notifications';
  private socket!: Socket;
  
  notifications = signal<AppNotification[]>([]);
  unreadCount = signal<number>(0);

  constructor(private http: HttpClient, private authService: AuthService) {
    // Automatically connect/disconnect based on authentication status using Angular Effects
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.connectSocket(user.id);
        this.fetchNotifications();
      } else {
        this.disconnectSocket();
        this.notifications.set([]);
        this.unreadCount.set(0);
      }
    });
  }

  private connectSocket(userId: number) {
    this.socket = io('http://localhost:5000');
    
    this.socket.on('connect', () => {
      console.log('Connected to notification WebSocket');
    });

    // Listen for user specific notification
    this.socket.on(`notification-${userId}`, (data: { message: string }) => {
      console.log('Real-time notification received:', data);
      
      // Fetch latest notifications to sync state
      this.fetchNotifications();
      
      // Dispatch browser notification (if permitted) or play custom alert
      if (Notification.permission === 'granted') {
        new Notification('SmartEstate Update', { body: data.message });
      }
    });
  }

  private disconnectSocket() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  fetchNotifications() {
    this.http.get<AppNotification[]>(this.apiUrl).subscribe({
      next: (list) => {
        this.notifications.set(list);
        this.unreadCount.set(list.filter(n => !n.isRead).length);
      },
      error: (err) => console.error('Error fetching notifications:', err)
    });
  }

  markAsRead(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/read`, {}).pipe(
      tap(() => {
        // Update local state signal
        const updated = this.notifications().map(n => {
          if (n.id === id) {
            return { ...n, isRead: true };
          }
          return n;
        });
        this.notifications.set(updated);
        this.unreadCount.set(updated.filter(n => !n.isRead).length);
      })
    );
  }
}
export { Socket };
