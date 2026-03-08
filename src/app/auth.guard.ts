import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { ToastService } from './toast/toast.service';

export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {

  const router = inject(Router);
  const toastService = inject(ToastService);
  const token = localStorage.getItem('token');

  if (!token) {
    router.navigate(['/login'], {
      queryParams: { returnUrl: state.url }
    });
    return false;
  }

  try {

    const decoded: any = jwtDecode(token);

    const expiry = decoded.exp * 1000;

    if (Date.now() > expiry) {

      localStorage.removeItem('token');
      localStorage.removeItem('role');

      toastService.error("Session expired. Please login again.");

      router.navigate(['/login'], {
        queryParams: { returnUrl: state.url }
      });

      return false;
    }

    return true;

  } catch {

    router.navigate(['/login']);
    return false;

  }

};
