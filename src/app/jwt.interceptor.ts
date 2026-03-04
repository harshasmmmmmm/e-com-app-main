import { HttpInterceptorFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  const isPaymentCall = req.url.includes('/payments/razorpay');
  const isAuthCall = req.url.includes('/auth/login') || req.url.includes('/auth/register');

  if (token && !isAuthCall) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(req);
};