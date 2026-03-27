import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

// --- MODELS ---

class Person {
  constructor(protected _name: string, protected _username: string, protected _password: string) {}
  get name() { return this._name; }
  get username() { return this._username; }
  get password() { return this._password; }
  set name(n: string) { this._name = n; }
  set username(u: string) { this._username = u; }
  set password(p: string) { this._password = p; }
}

class Admin extends Person {
  constructor(name: string, username: string, password: string) { super(name, username, password); }
}

class User extends Person {
  constructor(name: string, username: string, password: string) { super(name, username, password); }
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App implements OnInit {
  // Form Models
  name = '';
  username = '';
  password = '';
  confirmPassword = '';

  // UI State
  showLogin = false;
  showSignUp = false;
  isEditing = false;
  editIndex: number | null = null;
  currentUserType: 'admin' | 'user' | null = null;

  // "Database"
  admins: Admin[] = [new Admin('Admin', 'admin123', '1234')];
  users: User[] = [];
  filteredUsers: Person[] = [];

  // Search
  private searchSubject = new Subject<string>();
  private lastSearchTerm = '';

  // Error Messages
  loginEmailError = '';
  loginPasswordError = '';
  signupNameError = '';
  signupEmailError = '';
  signupPasswordError = '';
  signupConfirmError = '';

  ngOnInit() {
    this.loadUsers();
    
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      this.lastSearchTerm = term;
      this.applyFilter(term);
    });
  }

  // --- PERSISTENCE ---

  loadUsers() {
    const data = JSON.parse(localStorage.getItem('users') || '[]');
    this.users = data.map((u: any) => new User(u._name, u._username, u._password));
  }

  saveAndRefresh() {
    localStorage.setItem('users', JSON.stringify(this.users));
    this.applyFilter(this.lastSearchTerm);
  }

  // --- AUTHENTICATION & NAVIGATION ---

  toggleLogin() {
    this.showLogin = !this.showLogin;
    this.showSignUp = false;
    this.clearFields();
    this.clearErrors();
  }

  toggleSignUp() {
    this.showSignUp = !this.showSignUp;
    this.showLogin = false;
    this.isEditing = false;
    this.clearFields();
    this.clearErrors();
  }

  clearFields() {
    this.name = '';
    this.username = '';
    this.password = '';
    this.confirmPassword = '';
    this.editIndex = null;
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
    if (!this.username) { this.loginEmailError = 'Please enter your email'; return; }
    if (!this.password) { this.loginPasswordError = 'Please enter your password'; return; }

    const adminMatch = this.admins.find(a => a.username === this.username && a.password === this.password);
    if (adminMatch) {
      this.currentUserType = 'admin';
      this.showLogin = false;
      this.applyFilter('');
      return;
    }

    const userMatch = this.users.find(u => u.username === this.username && u.password === this.password);
    if (userMatch) {
      this.currentUserType = 'user';
      this.showLogin = false;
      this.applyFilter('');
      return;
    }

    this.loginEmailError = 'Invalid credentials';
  }

  logout() {
    this.currentUserType = null;
    this.filteredUsers = [];
    this.showLogin = false;
    this.showSignUp = false;
    this.clearFields();
  }

  // --- CRUD OPERATIONS ---

  startAddUser() {
    this.isEditing = false;
    this.clearFields();
    this.showSignUp = true;
  }

  startEdit(person: Person) {
    // Find index in the main users array
    this.editIndex = this.users.findIndex(u => u.username === person.username);
    if (this.editIndex === -1) return;

    this.isEditing = true;
    this.name = person.name;
    this.username = person.username;
    this.password = person.password;
    this.confirmPassword = person.password;
    this.showSignUp = true;
  }

  register() {
    this.clearErrors();

    // Basic Validation
    if (!this.name) this.signupNameError = 'Name is required';
    if (!this.username) this.signupEmailError = 'Email is required';
    if (!this.password) this.signupPasswordError = 'Password is required';
    
    if (this.signupNameError || this.signupEmailError || this.signupPasswordError) return;

    if (this.isEditing && this.editIndex !== null) {
      // UPDATE
      this.users[this.editIndex].name = this.name;
      this.users[this.editIndex].username = this.username;
      this.users[this.editIndex].password = this.password;
      alert('User Updated!');
    } else {
      // CREATE
      const exists = this.users.some(u => u.username === this.username);
      if (exists) { this.signupEmailError = 'Email already exists'; return; }
      
      this.users.push(new User(this.name, this.username, this.password));
      alert('User Registered!');
    }

    this.saveAndRefresh();
    this.showSignUp = false;
    this.clearFields();
  }

  deleteUser(person: Person) {
    if (confirm(`Delete user ${person.name}?`)) {
      this.users = this.users.filter(u => u.username !== person.username);
      this.saveAndRefresh();
    }
  }

  // --- SEARCH & FILTER ---

  onSearch(term: string) {
    this.searchSubject.next(term);
  }

  private applyFilter(term: string) {
    const source = this.currentUserType === 'admin' ? [...this.admins, ...this.users] : [/* Users only see themselves or specific logic */ ...this.users];
    
    if (!term) {
      this.filteredUsers = source;
    } else {
      const lowerTerm = term.toLowerCase();
      this.filteredUsers = source.filter(u => 
        u.name.toLowerCase().includes(lowerTerm) || 
        u.username.toLowerCase().includes(lowerTerm)
      );
    }
  }
}