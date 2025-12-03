// Demo payment processor (simulates Stripe). Replace with real Stripe integration for production.
export async function processDemoPayment({ amount, purchaserId }: { amount: number; purchaserId: string }) {
  console.log('Processing demo payment', { amount, purchaserId });
  // Simulate async call and return a fake paymentId
  return { success: true, paymentId: `demo_${Date.now()}` };
}