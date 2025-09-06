import mongoose, { Schema, InferSchemaType } from 'mongoose';

const IfscSchema = new Schema(
{
ifsc: { type: String, required: true, unique: true, index: true, uppercase: true },
bank: { type: String },
branch: { type: String },
address: { type: String },
contact: { type: String },
city: { type: String },
district: { type: String },
state: { type: String },
centre: { type: String },
micr: { type: String },
upi: { type: Boolean },
rtgs: { type: Boolean },
neft: { type: Boolean },
imps: { type: Boolean },
swift: { type: String },
/* Track provenance */
source: { type: String, default: 'unknown' }
},
{ timestamps: true }
);
export type IfscDoc = InferSchemaType<typeof IfscSchema> & { _id: mongoose.Types.ObjectId };

export const IfscModel = mongoose.model<IfscDoc>('Ifsc', IfscSchema);