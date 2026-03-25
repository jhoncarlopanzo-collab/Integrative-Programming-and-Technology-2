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

  currentUserType: 'admin' | 'user' | null = null;


  users: any[] = JSON.parse(localStorage.getItem('users') || '[]');

 
  loginEmailError = '';
  loginPasswordError = '';

  signupNameError = '';
  signupEmailError = '';
  signupPasswordError = '';
  signupConfirmError = '';

  toggleLogin() {
    this.showLogin = !this.showLogin;
    this.showSignUp = false;
    this.clearFields();
    this.clearErrors();
  }

  toggleSignUp() {
    this.showSignUp = !this.showSignUp;
    this.showLogin = false;
    this.clearFields();
    this.clearErrors();
  }

  clearFields() {
    this.name = '';
    this.username = '';
    this.password = '';
    this.confirmPassword = '';
  }

  clearErrors() {
    this.loginEmailError = '';
    this.loginPasswordError = '';
    this.signupNameError = '';
    this.signupEmailError = '';
    this.signupPasswordError = '';
    this.signupConfirmError = '';
  }

  login() {
    this.clearErrors();

    if (!this.username) {
      this.loginEmailError = 'Please enter your email';
      return;
    }

    if (!this.password) {
      this.loginPasswordError = 'Please enter your password';
      return;
    }

    if (this.username === 'admin123' && this.password === '1234') {
      this.currentUserType = 'admin';
      this.clearFields();
    } else {
      const user = this.users.find(
        (u: any) => u.username === this.username && u.password === this.password
      );

      if (user) {
        this.currentUserType = 'user';
        this.clearFields();
      } else {
        const emailExists = this.users.some(u => u.username === this.username);
        if (emailExists) {
          this.loginPasswordError = 'Incorrect password';
        } else {
          this.loginEmailError = 'Email not registered';
        }
      }
    }
  }

  register() {
    this.clearErrors();

    if (!this.name) {
      this.signupNameError = 'Please enter your full name';
    }

    if (!this.username) {
      this.signupEmailError = 'Please enter your email';
    } else {
      const emailPattern = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
      if (!emailPattern.test(this.username)) {
        this.signupEmailError = 'Invalid email format';
      }
    }

    if (!this.password) {
      this.signupPasswordError = 'Please enter a password';
    }

    if (!this.confirmPassword) {
      this.signupConfirmError = 'Please confirm your password';
    } else if (this.password && this.confirmPassword && this.password !== this.confirmPassword) {
      this.signupConfirmError = 'Passwords do not match';
    }

    if (this.signupNameError || this.signupEmailError || this.signupPasswordError || this.signupConfirmError) {
      return;
    }

    const exists = this.users.find(u => u.username === this.username);
    if (exists) {
      this.signupEmailError = 'User already exists!';
      return;
    }

    this.users.push({ name: this.name, username: this.username, password: this.password });
    localStorage.setItem('users', JSON.stringify(this.users));

    this.showSignUp = false;
    this.showLogin = true;
    this.clearFields();
  }

  logout() {
    this.currentUserType = null;
    this.showLogin = false;
    this.showSignUp = false;
    this.clearFields();
    this.clearErrors();
  }
}