export type IfscData = {
ifsc: string;
bank?: string;
branch?: string;
address?: string;
contact?: string;
city?: string;
district?: string;
state?: string;
centre?: string;
micr?: string;
upi?: boolean;
rtgs?: boolean;
neft?: boolean;
imps?: boolean;
swift?: string;
source: string; // which provider returned the data
};

export interface Provider {
id: string; // e.g., 'razorpay'
fetchByIFSC(code: string): Promise<IfscData | null>;
}