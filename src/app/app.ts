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
  username = '';
  password = '';
  confirmPassword = '';

  showLogin = false;
  showSignUp = false;

  currentView: 'home' | 'admin' | 'user' = 'home';

  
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
    this.username = '';
    this.password = '';
    this.confirmPassword = '';
  }

  
  login() {
    if (this.username === 'admin123' && this.password === '1234') {
      localStorage.setItem('lastUser', 'admin');
      this.clearFields(); 
      this.currentView = 'admin';
    } else {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const user = users.find(
        (u: any) => u.username === this.username && u.password === this.password
      );

      if (user) {
        localStorage.setItem('lastUser', this.username);
        this.clearFields(); 
        this.currentView = 'user';
      } else {
        alert('Login failed');
      }
    }
  }

  
  register() {
    if (!this.username || !this.password || !this.confirmPassword) {
      alert('Please fill all fields');
      return;
    }

    const emailPattern = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
    if (!emailPattern.test(this.username)) {
      alert('Please enter a valid email address');
      return;
    }

    if (this.password !== this.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const exists = users.find((u: any) => u.username === this.username);

    if (exists) {
      alert('User already exists!');
      return;
    }

    users.push({ username: this.username, password: this.password });
    localStorage.setItem('users', JSON.stringify(users));

    alert('Registration successful! Please login.');

    this.currentView = 'home';

    this.showSignUp = false;
    this.showLogin = true;

    this.clearFields(); 
  }

  logout() {
    localStorage.removeItem('lastUser');

    this.currentView = 'home';

    this.showLogin = false;
    this.showSignUp = false;

    this.clearFields();
  }
}