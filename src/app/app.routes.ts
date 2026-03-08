import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { SignupComponent } from './signup/signup.component';
import { RegistrationComponent } from './registration/registration.component';
import { CustomerComponent } from './customer/customer.component';
import { VendorComponent } from './vendor/vendor.component';
import { AdminComponent } from './admin/admin.component';
import { ProductEditComponent } from './product-edit/product-edit.component';
import { ProductAddComponent } from './product-add/product-add.component';
import { CartComponent } from './cart/cart.component';
import { OrdersComponent } from './orders/orders.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { PaymentComponent } from './payment/payment.component';
import { FavoritesComponent } from './favorites/favorites.component';
import { authGuard } from './auth.guard';
import { ChatBotComponent } from './chat/chat.component';

export const routes: Routes = [

  { path: '', redirectTo: 'customer', pathMatch: 'full' },

  { path: 'customer', component: CustomerComponent },
  { path: 'chat', component: ChatBotComponent },

  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'registration', component: RegistrationComponent },

  { path: 'admin', component: AdminComponent, canActivate: [authGuard] },

  { path: 'cart', component: CartComponent, canActivate: [authGuard] },

  {
    path: 'vendor',
    component: VendorComponent,
    canActivate: [authGuard],
    children: [
      { path: 'products/add', component: ProductAddComponent },
      { path: 'products/edit/:id', component: ProductEditComponent }
    ]
  },

  { path: 'orders', component: OrdersComponent, canActivate: [authGuard] },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'payment/:orderId', component: PaymentComponent, canActivate: [authGuard] },
  { path: 'favorites', component: FavoritesComponent, canActivate: [authGuard] },

];