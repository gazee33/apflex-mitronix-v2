// Define UUID type for consistent usage
export type UUID = string;

// Language code type for user preferences
export type LanguageCode = 'en' | 'de' | 'es' | 'fr' | 'ja' | 'zh';

// Auth model representing the authentication session
export interface AuthModel {
  access_token: string;
  refresh_token?: string;
}

// User model representing the user profile
export interface UserModel {
  id: number;
  name: string;
  business_name?: string | null;
  email: string;
  id_number?: number;
  phone?: string;
  token?: string;
  complete?: number;
  limit?: string;
  package?: {
    slug: string;
    name: string;
    logo: string;
  };
}
export interface SimpleUserModel {
  id: number;
  email: string;
  phone_number: string;
  phone_verified_at: string | null;
}

// Extended user profile model with additional fields
export interface UserProfileModel {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  fullname?: string; // May be stored directly in metadata
  email_verified?: boolean;
  occupation?: string;
  company_name?: string; // Using snake_case consistently
  phone?: string;
  roles?: number[]; // Array of role IDs
  pic?: string;
  language?: LanguageCode; // Maintain existing type
  is_admin?: boolean; // Added admin flag
}

// step 1: {{base_url}}/auth/request-otp
export interface RequestOtpPayload {
  phone_number: string;
}
export interface RequestOtpResponse {
  status: boolean;
  errNum: string;
  msg: string;
}

// step 2: check if RequestOtpResponse.status === true, That means the user is exist proceed to verify OTP:

// # verify OTP: {{base_url}}/auth/verify-otp

export interface VerifyOtpPayload {
  phone_number: string;
  otp: string;
  notification_token?: string;
}
export interface VerifyOtpResponse {
  status: boolean;
  errNum: string;
  msg: string;
  data?: UserModel | null;
}

// if check on step 2 VerifyOtpResponse.status === false and errNum === E422,
// That means user not exist, proceed to register user onboarding.
// # register user onboarding: {{base_url}}/auth/register/on-board

export interface RegisterOnBoardPayload {
  phone_number: string;
  email: string;
}
export interface RegisterOnBoardResponse {
  status: boolean;
  errNum: string;
  message: string;
  data?: {
    user?: UserModel;
    otp_expiry?: string;
    token?: string;
    email_sent?: boolean;
    sms_sent?: boolean;
  };
  errors?: Record<string, any>;
}
// step 3: After successful registration proceed to verify OTP again using on-boarding verify OTP endpoint
// # on-board verify OTP: {{base_url}}/auth/register/verify-otps/
// this endpoint using auth token from register on-board response
export interface OnBoardVerifyOtpPayload {
  phone_otp: string;
}

export interface OnBoardVerifyOtpResponse {
  status: boolean;
  errNum: string;
  message: string;
  data?: {
    user: SimpleUserModel;
  };
}
// step 4: After successful on-board verify OTP or login verify OTP, proceed to check on-boarding status
// we have 4 on-boarding steps to check:
// 1. nafath verification status
// 2. fecth CR status
// 3. get CR details status
// 4. KCY status
// # check on-boarding status: {{base_url}}/auth/register/checks, no payload required
export interface OnBoardingStatusResponse {
  status: boolean;
  errNum: string;
  message: string;
  data?: {
    phone_registered: boolean;
    nafath_verification: boolean;
    fetch_cr: boolean;
    get_cr_data: boolean;
    kyc: boolean;
  };
}
// step 5: After successful on-boarding status check, proceed to complete on-boarding steps if any step is false
// # case 1: complete nafath verification: {{base_url}}/auth/register/verify-id-with-nafath

export interface CompleteNafathVerificationPayload {
  id: string;
  phone_number: string;
}
export interface CompleteNafathVerificationResponse {
  status: boolean;
  errNum: string;
  msg: string;
  data?: {
    id: string;
    id_number: string;
    phone: string;
    random: string;
    transId: string;
    email_verified_at: string | null;
    try: number;
    created_at: string;
    updated_at: string;
  };
}
// # case 2: fetch CR: {{base_url}}/auth/register/fetch-cr, no payload required

export interface FetchCrResponse {
  result: {
    count: number;
    limit: number;
    offset: number;
  };
  name: string;
  identity: {
    id: string;
    typeId: number;
    typeName: string;
  };
  related: Array<{
    crNationalNumber: string;
    name: string;
    isMain: boolean;
    status: {
      id: number;
      name: string;
    };
    relation: {
      id: number;
      name: string;
    };
    positions: Array<unknown>;
    parties: Array<{
      typeId: number;
      typeName: string;
      partnership: Array<{
        id: number;
        name: string;
      }>;
    }>;
  }>;
}

// step 6: After successful fetch CRs, then the user will select one CR to get CR details.
// this operation of fetching details will be done on backend and will be saved on user profile we no need the details on frontend.
// # get CR details: {{base_url}}/business-verification
export interface GetCrDetailsPayload {
  cr_number: string;
}
export interface GetCrDetailsResponse {
  status: boolean;
  errNum: string;
  message: string;
  errors?: Record<string, any>;
}

// step 7: After successful get CR details, proceed to complete KCY step
// # complete KYC: POST {{base_url}}/kcy/set
export interface CompleteKcyPayload {
  pep: boolean;
  financial_issues: boolean;
  loan_or_debts: boolean;
  monthly_volume: string;
}

export interface CompleteKcyResponse {
  status: boolean;
  errNum?: string;
  msg: string;
  data?: any;
}

// after kyc completion, the on-boarding flow is done. the user now can show his order.
// # checkout order:POST {{base_url}}/apflex/get-temp-order
export interface GetTempOrderPayload {
  session_id: string;
}

export interface GetTempOrderResponse {
  status: boolean;
  data: {
    id: string;
    amount: string;
    currency: string;
    customer_details: {
      dob: string;
      name: string;
      email: string;
      phone: string;
    };
    shipping_details: {
      zip: string | null;
      name: string;
      email: string;
      phone: string;
      address: string;
    };
    order_details: {
      items: Array<{
        brand: string;
        color: string;
        title: string;
        category: string;
        quantity: number;
        image_url: string;
        unit_price: string;
        description: string | null;
        product_url: string;
        reference_id: string;
        discount_amount: string;
      }>;
      tax_amount: string;
      reference_id: string;
      discount_amount: string;
      shipping_amount: string;
    };
    reference_id: string;
    order_id: string | null;
    status: string;
    expires_at: string;
    lang: string;
    supplier_id: string;
    supplier_urls: {
      cancel: string;
      failure: string;
      success: string;
    };
    created_at: string;
    updated_at: string;
  };
}

// step 8: get user addresses GET {{base_url}}/user/addresses/get

export interface UserAddressModel {
  id: number;
  address: string;
  name: string;
  country_id: number;
  state_id: number;
  city_id: number;
  country_name: string;
  state_name: string;
  city_name: string;
  phone: string;
  latitude: number;
  longitude: number;
  is_default: boolean;
}
export interface GetUserAddressesResponse {
  status: boolean;
  errNum: string;
  msg: string;
  data: UserAddressModel[];
}

// step 9: assign this temp order as a checkout order (backend process) and return the installments details
// GET {{base_url}}/apflex/get-checkout/${session_id}/${addrId}

export interface GetCheckoutOrderResponse {
  status: boolean;
  errNum: string;
  msg: string;
  data: GetCheckoutOrderData;
}

export interface GetCheckoutOrderData {
  reference_id: number;
  order_code: string;
  supplier: {
    id: number;
    slug: string | null;
    user_id: number | null;
    name: string;
    logo: string;
    cover: string;
    rating: number;
  };
  status: {
    id: number;
    slug: string;
    name: string;
  };
  total: {
    amount: string;
    symbol: string;
  };
  order_date: string;
  shipping: {
    type: string | null;
    cost: {
      amount: string;
      symbol: string;
    };
  };
  reason: string;
  subtotal: {
    amount: number;
    symbol: string;
  };
  coupon_discount: {
    amount: number;
    symbol: string;
  };
  tax: {
    amount: number;
    symbol: string;
  };
  order_items: Array<{
    id: number;
    name: string;
    description: string;
    thumbnail_image: string;
    price: {
      amount: string;
      symbol: string;
    };
    quantity: number;
  }>;
  schedule_payments: Array<{
    payment_id: string;
    reference_id: number;
    name_shop: string;
    store_img: string;
    installment_number: number;
    current_installment: boolean;
    date: string;
    amount: {
      amount: string;
      symbol: string;
    };
    late_fee: {
      amount: string;
      symbol: string;
    };
    status: {
      name: string;
      slug: string;
    };
  }>;
}
