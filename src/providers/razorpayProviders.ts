import axios from 'axios';
import { IfscData, Provider } from './providers';

export class RazorpayProvider implements Provider {
id = 'razorpay' as const;

async fetchByIFSC(code: string): Promise<IfscData | null> {
const url = `https://ifsc.razorpay.com/${encodeURIComponent(code)}`;
try {
const res = await axios.get(url, { timeout: 8000 });
// Razorpay returns 404 for invalid IFSC
const data = res.data as Record<string, unknown>;
// Normalize keys (Razorpay uses uppercase keys typically)
const normalized: IfscData = {
ifsc: String(data["IFSC"] ?? code).toUpperCase(),
bank: (data["BANK"] as string) ?? undefined,
branch: (data["BRANCH"] as string) ?? undefined,
address: (data["ADDRESS"] as string) ?? undefined,
contact: (data["CONTACT"] as string) ?? undefined,
city: (data["CITY"] as string) ?? undefined,
district: (data["DISTRICT"] as string) ?? undefined,
state: (data["STATE"] as string) ?? undefined,
centre: (data["CENTRE"] as string) ?? undefined,
micr: (data["MICR"] as string) ?? undefined,
upi: typeof data["UPI"] === 'boolean' ? (data["UPI"] as boolean) : undefined,
rtgs: typeof data["RTGS"] === 'boolean' ? (data["RTGS"] as boolean) : undefined,
neft: typeof data["NEFT"] === 'boolean' ? (data["NEFT"] as boolean) : undefined,
imps: typeof data["IMPS"] === 'boolean' ? (data["IMPS"] as boolean) : undefined,
swift: (data["SWIFT"] as string) ?? undefined,
source: this.id,
};
return normalized;
} catch (err: any) {
if (axios.isAxiosError(err) && err.response?.status === 404) return null;
// Other errors (timeouts, network) -> bubble up so the caller can try next provider
throw err;
}
}
}