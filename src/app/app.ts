import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as signalR from '@microsoft/signalr';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  @ViewChild('messageContainer') messageContainer!: ElementRef;

  username = '';
  room = '';
  newMessage = '';
  messages: { user: string, text: string }[] = [];
  isConnected = false;
  private connection!: signalR.HubConnection;

  async joinChat() {
    if (!this.username || !this.room) return;

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5095/chatHub')
      .withAutomaticReconnect()
      .build();

    this.connection.on('ReceiveMessage', (user: string, message: string) => {
      this.messages.push({ user, text: message });
      setTimeout(() => {
        this.messageContainer.nativeElement.scrollTop = this.messageContainer.nativeElement.scrollHeight;
      }, 50);
    });

    await this.connection.start();
    await this.connection.invoke('JoinRoom', this.room);
    this.isConnected = true;
  }

  async sendMessage() {
    if (!this.newMessage.trim()) return;
    await this.connection.invoke('SendMessageToRoom', this.room, this.username, this.newMessage);
    this.newMessage = '';
  }
}