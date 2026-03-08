import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../chat.service';

@Component({
  selector: 'app-chat-bot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
styleUrls: ['./chat.component.css']
})
export class ChatBotComponent {

  messages: { text: string, sender: string }[] = [];
  userInput = '';
  open = false;
  
  quickOptions = [
    'Show Products',
    'Delivery',
    'Return Policy',
    'Payment'
  ];

  constructor(private chatService: ChatService) {}

  toggleChat() {
    this.open = !this.open;
    // Show welcome message and quick options when chat opens
    if (this.open && this.messages.length === 0) {
      this.messages.push({
        text: 'Hi! Welcome to E-Mart Support. How can I help you today?',
        sender: 'bot'
      });
    }
  }

  sendQuickOption(option: string) {
    // Add user message
    this.messages.push({
      text: option,
      sender: 'user'
    });

    // Call backend
    this.chatService.ask(option).subscribe(res => {
      this.messages.push({
        text: res,
        sender: 'bot'
      });
    });
  }

  sendMessage() {

    if (!this.userInput.trim()) return;

    const msg = this.userInput;

    // user message
    this.messages.push({
      text: msg,
      sender: 'user'
    });

    // call backend
    this.chatService.ask(msg).subscribe(res => {

      this.messages.push({
        text: res,
        sender: 'bot'
      });

    });

    this.userInput = '';
  }

}
