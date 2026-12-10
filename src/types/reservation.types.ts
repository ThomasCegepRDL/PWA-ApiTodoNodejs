export interface Reservation {
  id: string;
  bedroomId: string;
  nbClients: number;
  userId: string;
  startDate: Date;
  endDate: Date;
  isCanceled: boolean;
  transactionId: string | null;
  status: string;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateReservationRequest {
  bedroomId: string;
  nbClients: number;
  userId: string;
  startDate: Date;
  endDate: Date;
  isCanceled?: boolean;
  transactionId?: string | null;
  status?: string;
  totalPrice: number;
}

export interface UpdateReservationRequest {
  nbClients?: number;
  startDate?: Date;
  endDate?: Date;  
}

export interface CancelReservationRequest {
  id: string;
  isCanceled: boolean;
}

export interface PaymentResponse {
  transactionId: string;
  status: string;
  amount: number;
}

export interface ReservationResponse {
  id: string;
  bedroomId: string;
  nbClients: number;
  userId: string;
  startDate: Date;
  endDate: Date;
  isCanceled: boolean;
  transactionId: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}