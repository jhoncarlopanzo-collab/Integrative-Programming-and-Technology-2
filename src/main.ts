import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Routes } from '@angular/router';
import { App } from './app/app';


const routes: Routes = [
  { path: '', component: App },
 
];

bootstrapApplication(App, {
  providers: [provideRouter(routes)],
});