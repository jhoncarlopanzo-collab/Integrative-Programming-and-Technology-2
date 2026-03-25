import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {
  name = '';
  username = '';
  password = '';
  confirmPassword = '';

  showLogin = false;
  showSignUp = false;

  currentView: 'home' | 'admin' | 'user' = 'home';

  users: any[] = JSON.parse(localStorage.getItem('users') || '[]');
  admins: any[] = [
    { name: 'Admin', username: 'admin123', password: '1234' }
  ];

  currentUserType: 'admin' | 'user' | null = null;

  toggleLogin() {
    this.showLogin = !this.showLogin;
    this.showSignUp = false;
    this.clearFields();
  }

  toggleSignUp() {
    this.showSignUp = !this.showSignUp;
    this.showLogin = false;
    this.clearFields();
  }

  clearFields() {
    this.name = '';
    this.username = '';
    this.password = '';
    this.confirmPassword = '';
  }

  login() {
    if (!this.username) {
      alert('Please enter your email');
      return;
    }
    if (!this.password) {
      alert('Please enter your password');
      return;
    }

    if (this.username === 'admin123' && this.password === '1234') {
      this.currentUserType = 'admin';
      this.currentView = 'home';
      this.clearFields();
    } else {
      const user = this.users.find(u => u.username === this.username && u.password === this.password);
      if (user) {
        this.currentUserType = 'user';
        this.currentView = 'home';
        this.clearFields();
      } else {
    
        const emailExists = this.users.some(u => u.username === this.username);
        if (emailExists) {
          alert('Incorrect password');
        } else {
          alert('Email not registered');
        }
      }
    }
  }

  register() {
    if (!this.name) {
      alert('Please enter your full name');
      return;
    }
    if (!this.username) {
      alert('Please enter your email');
      return;
    }
    if (!this.password) {
      alert('Please enter a password');
      return;
    }
    if (!this.confirmPassword) {
      alert('Please confirm your password');
      return;
    }


    const emailPattern = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
    if (!emailPattern.test(this.username)) {
      alert('Invalid email format');
      return;
    }

   
    if (this.password !== this.confirmPassword) {
      alert('Passwords do not match');
      return;
    }


    const exists = this.users.find(u => u.username === this.username);
    if (exists) {
      alert('User already exists!');
      return;
    }

   
    this.users.push({ name: this.name, username: this.username, password: this.password });
    localStorage.setItem('users', JSON.stringify(this.users));

    alert('Registration successful! Please login.');
    this.showSignUp = false;
    this.showLogin = true;
    this.clearFields();
  }

  logout() {
    this.currentUserType = null;
    this.currentView = 'home';
    this.showLogin = false;
    this.showSignUp = false;
    this.clearFields();
  }
}