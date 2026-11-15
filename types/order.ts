export type DeliveryMethod = "pickup" | "courier" | "regional";

export type PaymentMethod = "card" | "cash";

export interface OrderItemLine {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface OrderCustomer {
  firstName: string;
  lastName: string;
  company?: string;
  email: string;
  phone: string;
  comment?: string;
}

export interface SubmittedOrder {
  number: string;
  date: string;
  items: OrderItemLine[];
  subtotal: number;
  discount: number;
  promoCode?: string | null;
  deliveryCost: number;
  total: number;
  deliveryMethod: DeliveryMethod;
  deliveryLabel: string;
  /** Дата (YYYY-MM-DD) и интервал доставки курьером. */
  deliveryDate?: string;
  deliverySlot?: string;
  paymentMethod: PaymentMethod;
  paymentLabel: string;
  paid?: boolean;
  paymentId?: string | number;
  customer: OrderCustomer;
  address?: string;
}
