import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";

interface InitPaymentInput {
  transactionId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
}

interface SslInitResponse {
  status?: string;
  failedreason?: string;
  sessionkey?: string;
  GatewayPageURL?: string;
}

export interface SslValidationResponse {
  status?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string;
  currency?: string;
  bank_tran_id?: string;
  card_type?: string;
}

function baseUrl() {
  return env.SSLCOMMERZ_IS_SANDBOX
    ? "https://sandbox.sslcommerz.com"
    : "https://securepay.sslcommerz.com";
}

export async function initiateSslcommerzPayment(input: InitPaymentInput) {
  const form = new FormData();
  const fields: Record<string, string> = {
    store_id: env.SSLCOMMERZ_STORE_ID,
    store_passwd: env.SSLCOMMERZ_STORE_PASSWORD,
    total_amount: input.amount.toFixed(2),
    currency: "BDT",
    tran_id: input.transactionId,
    success_url: `${env.SERVER_URL}/api/fundings/callback/success`,
    fail_url: `${env.SERVER_URL}/api/fundings/callback/fail`,
    cancel_url: `${env.SERVER_URL}/api/fundings/callback/cancel`,
    ipn_url: `${env.SERVER_URL}/api/fundings/ipn`,
    product_name: "PulseLink Community Blood Fund",
    product_category: "Donation",
    product_profile: "non-physical goods",
    shipping_method: "NO",
    num_of_item: "1",
    cus_name: input.customerName,
    cus_email: input.customerEmail,
    cus_add1: "Dhaka",
    cus_add2: "Bangladesh",
    cus_city: "Dhaka",
    cus_state: "Dhaka",
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    cus_phone: "01700000000",
    ship_name: input.customerName,
    ship_add1: "Dhaka",
    ship_add2: "Bangladesh",
    ship_city: "Dhaka",
    ship_state: "Dhaka",
    ship_postcode: "1000",
    ship_country: "Bangladesh",
    value_a: input.customerEmail,
  };

  for (const [key, value] of Object.entries(fields)) {
    form.append(key, value);
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl()}/gwprocess/v4/api.php`, {
      method: "POST",
      body: form,
    });
  } catch {
    throw new ApiError(502, "The payment gateway is unreachable right now. Please try again.");
  }

  const payload = (await response.json().catch(() => ({}))) as SslInitResponse;
  if (!response.ok || payload.status !== "SUCCESS" || !payload.GatewayPageURL) {
    throw new ApiError(
      502,
      payload.failedreason || "SSLCommerz could not start this payment. Please try again.",
    );
  }

  return {
    gatewayUrl: payload.GatewayPageURL,
    sessionKey: payload.sessionkey || "",
  };
}

export async function validateSslcommerzPayment(valId: string): Promise<SslValidationResponse> {
  const params = new URLSearchParams({
    val_id: valId,
    store_id: env.SSLCOMMERZ_STORE_ID,
    store_passwd: env.SSLCOMMERZ_STORE_PASSWORD,
    format: "json",
    v: "1",
  });

  let response: Response;
  try {
    response = await fetch(`${baseUrl()}/validator/api/validationserverAPI.php?${params.toString()}`, {
      method: "GET",
    });
  } catch {
    throw new ApiError(502, "Could not reach SSLCommerz to verify this payment.");
  }

  const payload = (await response.json().catch(() => ({}))) as SslValidationResponse;
  if (!response.ok) {
    throw new ApiError(502, "SSLCommerz rejected the payment verification request.");
  }
  return payload;
}
