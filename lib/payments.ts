import { nanoid } from "nanoid";

export type PaymentResult = {
  id: string;
  status: "SUCCEEDED" | "FAILED" | "PENDING";
  provider: "YooKassa";
};

export async function createPayment({
  amount,
  currency,
  description
}: {
  amount: number;
  currency: string;
  description: string;
}): Promise<PaymentResult> {
  // Stub integration for YooKassa
  await new Promise((resolve) => setTimeout(resolve, 600));
  return {
    id: `demo_${nanoid(10)}`,
    status: "SUCCEEDED",
    provider: "YooKassa"
  };
}

export async function chargeRecurring({
  amount,
  currency,
  description
}: {
  amount: number;
  currency: string;
  description: string;
}): Promise<PaymentResult> {
  return createPayment({ amount, currency, description });
}
