export type UserRole = "admin" | "operator" | "customer";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string;
  address?: string;
  isActive: boolean;
}

export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";

export type ProcessingStatus = "PENDING" | "PROCESSED";

export interface WasteCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  examples: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface RecyclingCenter {
  _id: string;
  name: string;
  location: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

export interface CollectionRequestItem {
  categoryId: string;
  categoryName: string;
  categoryImage?: string;
  unitPricePerKg: number;
  estimatedWeightKg: number;
  actualWeightKg?: number;
  description?: string;
  wasteImage?: string;
  recyclableWeightKg?: number;
  nonRecyclableWeightKg?: number;
  recyclingCenterId?: string;
  recyclingCenterName?: string;
  processingNotes?: string;
  processingStatus: ProcessingStatus;
}

export interface CollectionRequest {
  _id: string;
  requestNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  assignedOperatorId?: string | null;
  assignedOperatorName?: string | null;
  assignedOperatorEmail?: string | null;
  assignedOperatorPhone?: string | null;
  items: CollectionRequestItem[];
  pickupAddress: string;
  serviceAreaId: string;
  serviceAreaName: string;
  city: string;
  preferredDate: string;
  preferredTimeSlot: string;
  confirmedPickupDate?: string | null;
  confirmedTimeSlot?: string | null;
  instructions?: string;
  estimatedFee: number;
  finalFee?: number | null;
  requestStatus: RequestStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string | null;
  collectionProofImage?: string | null;
  collectionNotes?: string | null;
  collectedAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  _id: string;
  requestId: string;
  requestNumber: string;
  customerId: string;
  customerName?: string;
  customerEmail: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  stripeSessionId: string;
  stripePaymentIntentId?: string;
  stripeStatus?: string;
  stripePaymentStatus?: string;
  paidAt?: string | null;
  createdAt: string;
}

export interface AppNotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  relatedRequestId?: string;
  isRead: boolean;
  createdAt: string;
}
