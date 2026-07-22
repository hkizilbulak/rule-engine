export interface Rule {
  id: number;
  shortDescription: string;
  description: string;
  version: number;
  rule: string;
  validityStartDate: string | null;
  validityFinishDate: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface RuleFormData {
  shortDescription: string;
  description: string;
  rule: string;
  validityStartDate: string;
  validityFinishDate: string;
}

export interface Card {
  brand: string;
  business: boolean;
  type: string;
  schema: string;
  issuer: string;
  country: string;
  binNumber: string;
}

export interface UsedCampaign {
  id: number;
  name: string;
  usedTime: string;
}

export interface CheckRequest {
  hash: string;
  phone: string;
  categories: string[];
  posProviderType: string;
  totalAmount: number;
  paymentType: string;
  card: Card;
  usedCampaigns: UsedCampaign[];
}

export interface ActionResponse {
  order: number;
  name: string;
  params: Record<string, string>;
}

export interface CampaignResponse {
  id: number;
  name: string;
  description: string;
  version: number;
  actions: ActionResponse[];
}

export interface CheckResponse {
  campaigns: CampaignResponse[];
}
