import { PaymentResponse} from '../types/reservation.types';
import { User } from '../types/user.types';


export class BankService {
  
   async payment(transactionId: string, user: User): Promise<PaymentResponse> {
    // Appel à l'API de paiement externe
    const payload = { transactionId, userEmail: user.email, userPassword: user.password };
    
     const response = await fetch('https://banque.maximlevesque.com/api/transactions/payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'APP_ID': process.env.APP_ID || '',
        'CLIENT_ID': process.env.CLIENT_ID || '',
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    return data as PaymentResponse;
  }

}